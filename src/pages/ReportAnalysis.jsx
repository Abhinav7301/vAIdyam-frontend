import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { useUser } from '../context/UserContext';
import { useLanguage } from '../context/LanguageContext';
import api from '../lib/api';
import {
  CloudUpload,
  FileText,
  FileImage,
  X,
  Sparkles,
  FileUp,
  AlertOctagon,
  ChevronDown,
  ChevronUp,
  Search,
  Check,
  Send,
  Trash2,
  ListFilter,
  Eye,
  RefreshCw,
  ArrowRight,
  Activity,
  ClipboardList,
  ShieldAlert,
  Apple,
  Download,
} from 'lucide-react';
import SpecialistBadge from '../components/SpecialistBadge';
import EmergencyBadge from '../components/EmergencyBadge';
import DoctorAvatar from '../components/DoctorAvatar';
import toast from 'react-hot-toast';

const parseAiSummary = (aiSummary) => {
  if (!aiSummary) return null;

  const sections = {
    summary: '',
    findings: '',
    precautions: '',
    foods: '',
    emergency: ''
  };

  const lines = aiSummary.split('\n');
  let currentSection = 'summary';

  for (const line of lines) {
    const cleanLine = line.trim();
    if (!cleanLine) continue;

    // Detect section headers
    if (cleanLine.match(/^(###|\*\*|)?\s*1\.\s*.*(Summary|overall)/i)) {
      currentSection = 'summary';
      continue;
    }
    if (cleanLine.match(/^(###|\*\*|)?\s*2\.\s*.*(Findings|Parameters)/i)) {
      currentSection = 'findings';
      continue;
    }
    if (cleanLine.match(/^(###|\*\*|)?\s*3\.\s*.*(Precautions|Advisory)/i)) {
      currentSection = 'precautions';
      continue;
    }
    if (cleanLine.match(/^(###|\*\*|)?\s*4\.\s*.*(Foods|Diet|Nutrition)/i)) {
      currentSection = 'foods';
      continue;
    }
    if (cleanLine.match(/^(###|\*\*|)?\s*5\.\s*.*(Emergency|Warning|Alert)/i)) {
      currentSection = 'emergency';
      continue;
    }

    if (sections[currentSection]) {
      sections[currentSection] += '\n' + line;
    } else {
      sections[currentSection] = line;
    }
  }

  for (const key in sections) {
    sections[key] = sections[key].trim();
  }

  return sections;
};

const parseBiomarkers = (text) => {
  if (!text) return [];
  const lines = text.split('\n');
  const biomarkers = [];
  
  const regex = /([a-zA-Z\s]+)\s*:\s*([\d.]+)\s*([a-zA-Z/%³\s]+)?(?:\((?:normal|opt|range)?\s*[:<>]?\s*([\d.]+)\s*[-–]\s*([\d.]+)\)|\((?:normal|opt|range)?\s*[:<>]?\s*([<>=]+)?\s*([\d.]+)\))?/i;

  for (const line of lines) {
    const cleanLine = line.replace(/^[•*\s-]+/, '').trim();
    const match = cleanLine.match(regex);
    if (match) {
      const name = match[1].trim();
      if (name.toLowerCase().includes('findings') || name.toLowerCase().includes('summary') || name.toLowerCase().includes('parameter') || name.toLowerCase().includes('result')) {
        continue;
      }
      const value = parseFloat(match[2]);
      const unit = match[3] ? match[3].trim() : '';
      
      if (match[4] && match[5]) {
        const min = parseFloat(match[4]);
        const max = parseFloat(match[5]);
        biomarkers.push({ name, value, unit, min, max, type: 'range' });
      } else if (match[7]) {
        const operator = match[6] ? match[6].trim() : '<';
        const limit = parseFloat(match[7]);
        biomarkers.push({ name, value, unit, limit, operator, type: 'limit' });
      }
    }
  }
  return biomarkers;
};

function BiomarkerVisualGauge({ name, value, unit, min, max, limit, operator, type }) {
  let percentage = 50;
  let status = 'normal';
  let label = 'Normal';

  if (type === 'range') {
    if (value < min) {
      status = 'low';
      label = 'Low';
      percentage = Math.max(5, (value / min) * 30);
    } else if (value > max) {
      status = 'high';
      label = 'High';
      const diff = value - max;
      percentage = Math.min(95, 70 + (diff / max) * 25);
    } else {
      status = 'normal';
      label = 'Normal';
      percentage = 30 + ((value - min) / (max - min)) * 40;
    }
  } else {
    const isLessThan = operator.includes('<');
    if (isLessThan) {
      if (value > limit) {
        status = 'high';
        label = 'High';
        percentage = Math.min(95, 60 + ((value - limit) / limit) * 35);
      } else {
        status = 'normal';
        label = 'Normal';
        percentage = Math.max(5, (value / limit) * 60);
      }
    } else {
      if (value < limit) {
        status = 'low';
        label = 'Low';
        percentage = Math.max(5, (value / limit) * 60);
      } else {
        status = 'normal';
        label = 'Normal';
        percentage = 60 + ((value - limit) / limit) * 35;
      }
    }
  }

  const trackColorClass = 
    status === 'low' ? 'bg-[#4F8EF7]' : 
    status === 'high' ? 'bg-[#FF5C5C]' : 'bg-[#00C9A7]';

  const glowColorClass = 
    status === 'low' ? 'shadow-[0_0_12px_#4F8EF7]' : 
    status === 'high' ? 'shadow-[0_0_12px_#FF5C5C]' : 'shadow-[0_0_12px_#00C9A7]';

  const badgeColorClass = 
    status === 'low' ? 'bg-[#4F8EF7]/10 text-[#4F8EF7] border-[#4F8EF7]/20' : 
    status === 'high' ? 'bg-[#FF5C5C]/10 text-[#FF5C5C] border-[#FF5C5C]/20' : 
    'bg-[#00C9A7]/10 text-[#00C9A7] border-[#00C9A7]/20';

  return (
    <div className="bg-navy-elevated/30 border border-[#ffffff05] rounded-xl p-4 space-y-3 shadow-lg">
      <div className="flex justify-between items-center">
        <div>
          <span className="text-xs font-bold text-[#EEF2FF]">{name}</span>
          <span className="text-[10px] text-[#8A9BC4] ml-1.5">({value} {unit})</span>
        </div>
        <span className={`text-[9px] uppercase font-extrabold tracking-widest px-2 py-0.5 rounded border ${badgeColorClass}`}>
          {label}
        </span>
      </div>

      <div className="relative pt-4 pb-2">
        <div className="h-2 w-full bg-navy-elevated rounded-full relative overflow-hidden flex">
          <div className="w-[30%] h-full bg-blue-500/10 border-r border-[#ffffff03]" />
          <div className="w-[40%] h-full bg-teal-500/5 border-r border-[#ffffff03]" />
          <div className="w-[30%] h-full bg-red-500/10" />
        </div>

        <div 
          className={`absolute top-2.5 w-3 h-5 rounded-full ${trackColorClass} ${glowColorClass} -ml-1.5 transition-all duration-500`}
          style={{ left: `${percentage}%` }}
        >
          <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 bg-navy border border-[#ffffff08] rounded px-1.5 py-0.5 text-[8px] font-bold text-[#EEF2FF] whitespace-nowrap shadow-md pointer-events-none">
            {value} {unit}
          </div>
        </div>
      </div>

      <div className="flex justify-between text-[9px] text-[#5A6A8E]">
        {type === 'range' ? (
          <>
            <span>Min: {min} {unit}</span>
            <span>Max: {max} {unit}</span>
          </>
        ) : (
          <>
            <span>Limit: {operator} {limit} {unit}</span>
            <span></span>
          </>
        )}
      </div>
    </div>
  );
}

export default function ReportAnalysis() {
  const { user } = useUser();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { id: routeReportId } = useParams();
  const [searchParams] = useSearchParams();
  
  const [activeTab, setActiveTab] = useState('upload'); // 'upload' | 'myreports'
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [pollingReportId, setPollingReportId] = useState(null);
  const [pollingProgress, setPollingProgress] = useState(0);
  const [pollingStatusText, setPollingStatusText] = useState('');
  
  // Results view state
  const [activeReport, setActiveReport] = useState(null);
  const [ocrExpanded, setOcrExpanded] = useState(false);
  const [sharingModalOpen, setSharingModalOpen] = useState(false);
  const [doctorsList, setDoctorsList] = useState([]);
  const [doctorSearchText, setDoctorSearchText] = useState('');
  const [selectedDoctorId, setSelectedDoctorId] = useState(null);
  const [sharingLoading, setSharingLoading] = useState(false);

  // My Reports list state
  const [reportsList, setReportsList] = useState([]);
  const [reportsTotal, setReportsTotal] = useState(0);
  const [reportsOffset, setReportsOffset] = useState(0);
  const [listLoading, setListLoading] = useState(false);

  // Synchronize Tab state from direct URL routing
  useEffect(() => {
    if (routeReportId) {
      fetchSingleReport(routeReportId);
    }
  }, [routeReportId]);

  // Fetch report when accessed directly via URL
  const fetchSingleReport = async (reportId) => {
    try {
      setUploading(true);
      const res = await api.get(`/api/reports/${reportId}`);
      setActiveReport(res.data);
      setActiveTab('upload'); // show standard result board
    } catch (err) {
      console.error(err);
      toast.error(t('failedLoadReport'));
    } finally {
      setUploading(false);
    }
  };

  // ─── POLLING LOGIC ───
  const startPolling = useCallback((reportId) => {
    setPollingReportId(reportId);
    setPollingProgress(0);
    setPollingStatusText(t('extractingText'));
    
    let attempts = 0;
    const maxAttempts = 30; // 2 minutes max
    
    const interval = setInterval(async () => {
      attempts++;
      
      // Update simulated progress bar state
      if (attempts <= 5) {
        setPollingProgress(attempts * 6); // 0-30%
        setPollingStatusText(t('extractingText'));
      } else if (attempts <= 15) {
        setPollingProgress(30 + (attempts - 5) * 4); // 30-70%
        setPollingStatusText(t('aiAnalyzingValues'));
      } else if (attempts <= 25) {
        setPollingProgress(70 + (attempts - 15) * 3); // 70-100%
        setPollingStatusText(t('generatingSummary'));
      }

      try {
        const res = await api.get(`/api/reports/${reportId}`);
        const report = res.data;

        if (report.ai_summary && !report.ai_summary.includes('Processing… Please check back')) {
          clearInterval(interval);
          setPollingProgress(100);
          setPollingReportId(null);
          setActiveReport(report);
          toast.success(t('reportAnalyzed'));
          // Redirect to path to allow bookmarkable analysis
          navigate(`/dashboard/reports/${reportId}`);
        }
      } catch (err) {
        console.error('Polling error:', err);
      }

      if (attempts >= maxAttempts) {
        clearInterval(interval);
        setPollingReportId(null);
        setUploading(false);
        toast.error(t('analysisTimeout'));
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [navigate, t]);

  // ─── DROPZONE SETUP ───
  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
      setActiveReport(null); // Clear previous results on fresh drop
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': [],
      'image/png': [],
      'image/jpeg': [],
      'image/jpg': [],
      'image/webp': [],
    },
    maxSize: 10 * 1024 * 1024,
    multiple: false,
  });

  const uploadReport = async () => {
    if (!file || !user?.id) return;
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post(`/api/reports/upload/${user.id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      const { report_id } = res.data;
      startPolling(report_id);
    } catch (err) {
      console.error(err);
      const detail = err.response?.data?.detail || t('failedUploadReport');
      toast.error(detail);
      setUploading(false);
    }
  };

  const handleDemoAnalysis = () => {
    setUploading(true);
    setPollingReportId("demo");
    setPollingProgress(0);
    setPollingStatusText(t('extractingText') || 'Extracting report text...');

    let progress = 0;
    const interval = setInterval(() => {
      progress += 20;
      setPollingProgress(progress);
      if (progress === 40) {
        setPollingStatusText(t('aiAnalyzingValues') || 'AI checking biomarker values...');
      } else if (progress === 80) {
        setPollingStatusText(t('generatingSummary') || 'Generating recommendations...');
      }

      if (progress >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          const demoReport = {
            id: "demo-report-id",
            file_name: "demo_health_check_report.pdf",
            report_type: "application/pdf",
            ai_summary: `### 1. Summary
Overall health checkup indicates good vital signs with minor variations in specific blood biomarkers. Cardiovascular parameters are stable.

### 2. Key Findings
• Blood Sugar: 145 mg/dL (70-100)
• Hemoglobin: 11.2 g/dL (12-16)
• Total Cholesterol: 245 mg/dL (<200)
• Thyroid Stimulating Hormone: 2.1 mIU/L (0.4-4.0)

### 3. General Precautions
• Monitor sugar levels weekly.
• Limit intake of high glycemic index carbohydrates.
• Increase iron-rich food consumption.

### 4. Recommended Foods
• Spinach, lentils, pomegranate (for iron enrichment).
• Whole grains, green vegetables, oats.

### 5. Warning
Ensure regular consultation if blood sugar levels exceed 150 mg/dL.`,
            specialist_recommendation: "General Physician",
            ocr_text: "PATIENT: John Doe\nAGE: 45\nTESTS:\nFASTING BLOOD GLUCOSE: 145 mg/dL\nHEMOGLOBIN: 11.2 g/dL\nCHOLESTEROL: 245 mg/dL\nTSH: 2.1 mIU/L"
          };
          setPollingReportId(null);
          setActiveReport(demoReport);
          toast.success(t('reportAnalyzed') || 'Report analyzed successfully!');
        }, 500);
      }
    }, 800);
  };

  const downloadPdfReport = () => {
    if (!activeReport) return;

    const parsed = parseAiSummary(activeReport.ai_summary);
    const biomarkers = parsed ? parseBiomarkers(parsed.findings) : [];
    const alerts = getEmergencyAlerts(activeReport.ai_summary);
    const dateStr = new Date().toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('Please allow popups to download the PDF report.');
      return;
    }

    const biomarkerRows = biomarkers.map(b => {
      let statusColor = '#00C9A7'; // normal
      if (b.type === 'range') {
        if (b.value < b.min) statusColor = '#4F8EF7'; // low
        else if (b.value > b.max) statusColor = '#FF5C5C'; // high
      } else {
        const isLessThan = b.operator.includes('<');
        if (isLessThan && b.value > b.limit) statusColor = '#FF5C5C';
        else if (!isLessThan && b.value < b.limit) statusColor = '#4F8EF7';
      }

      const statusLabel = b.type === 'range' 
        ? (b.value < b.min ? 'LOW' : b.value > b.max ? 'HIGH' : 'NORMAL')
        : (b.operator.includes('<') 
            ? (b.value > b.limit ? 'HIGH' : 'NORMAL') 
            : (b.value < b.limit ? 'LOW' : 'NORMAL'));

      const refRange = b.type === 'range' 
        ? `${b.min} - ${b.max} ${b.unit}` 
        : `${b.operator} ${b.limit} ${b.unit}`;

      return `
        <tr>
          <td style="font-weight: 600; color: #0F172A;">${b.name}</td>
          <td style="font-weight: bold; color: ${statusColor};">${b.value} ${b.unit}</td>
          <td style="color: #475569;">${refRange}</td>
          <td>
            <span style="display: inline-block; padding: 3px 8px; border-radius: 4px; font-size: 10px; font-weight: 800; background: ${statusColor}15; color: ${statusColor}; border: 1px solid ${statusColor}30;">
              ${statusLabel}
            </span>
          </td>
        </tr>
      `;
    }).join('');

    const precautionsHtml = parsed && parsed.precautions 
      ? parsed.precautions.split('\n').map(p => `<li style="margin-bottom: 6px;">${p.replace(/^[•*\s-]+/, '')}</li>`).join('')
      : '';

    const foodsHtml = parsed && parsed.foods 
      ? parsed.foods.split('\n').map(f => `<li style="margin-bottom: 6px;">${f.replace(/^[•*\s-]+/, '')}</li>`).join('')
      : '';

    const alertsBlock = alerts && alerts.length > 0
      ? `
        <div style="background: #FFF5F5; border: 1px solid #FEB2B2; border-radius: 8px; padding: 15px; margin-bottom: 20px; color: #C53030;">
          <h3 style="margin-top: 0; margin-bottom: 8px; font-size: 14px; font-weight: bold; display: flex; align-items: center; gap: 8px;">
            ⚠️ CRITICAL WARNINGS IDENTIFIED
          </h3>
          <ul style="margin: 0; padding-left: 20px; font-size: 12px; line-height: 1.5;">
            ${alerts.map(a => `<li>${a}</li>`).join('')}
          </ul>
        </div>
      `
      : '';

    const content = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>vAIdyam Clinical Analysis Summary</title>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Outfit:wght@700;900&display=swap" rel="stylesheet">
        <style>
          body {
            font-family: 'Inter', sans-serif;
            color: #1E293B;
            background: #FFFFFF;
            margin: 0;
            padding: 40px;
            font-size: 13px;
            line-height: 1.6;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 2px solid #E2E8F0;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .logo {
            font-family: 'Outfit', sans-serif;
            font-size: 28px;
            font-weight: 900;
            color: #0D9488;
            letter-spacing: -0.03em;
          }
          .logo span {
            color: #1D4ED8;
          }
          .report-title {
            text-align: right;
          }
          .report-title h1 {
            margin: 0;
            font-size: 18px;
            font-weight: 800;
            color: #0F172A;
            letter-spacing: -0.01em;
          }
          .report-title p {
            margin: 4px 0 0 0;
            font-size: 11px;
            color: #64748B;
          }
          .metadata-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 15px;
            background: #F8FAFC;
            border: 1px solid #E2E8F0;
            border-radius: 8px;
            padding: 15px;
            margin-bottom: 30px;
          }
          .meta-item span {
            display: block;
            font-size: 10px;
            font-weight: bold;
            color: #64748B;
            text-transform: uppercase;
            letter-spacing: 0.05em;
          }
          .meta-item strong {
            font-size: 13px;
            color: #0F172A;
          }
          h2 {
            font-size: 14px;
            font-weight: 800;
            color: #0F172A;
            border-bottom: 1px solid #E2E8F0;
            padding-bottom: 6px;
            margin-top: 25px;
            margin-bottom: 12px;
            text-transform: uppercase;
            letter-spacing: 0.03em;
          }
          .summary-box {
            background: #F8FAFC;
            border-left: 4px solid #0D9488;
            border-radius: 0 8px 8px 0;
            padding: 15px;
            margin-bottom: 25px;
            font-style: italic;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 25px;
          }
          th {
            background: #F1F5F9;
            color: #475569;
            font-size: 11px;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            text-align: left;
            padding: 10px 12px;
            border-bottom: 2px solid #E2E8F0;
          }
          td {
            padding: 12px;
            border-bottom: 1px solid #E2E8F0;
            font-size: 12.5px;
          }
          .grid-col {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 20px;
            margin-bottom: 25px;
          }
          .col-box {
            background: #F8FAFC;
            border: 1px solid #E2E8F0;
            border-radius: 8px;
            padding: 15px;
          }
          .col-box h3 {
            margin-top: 0;
            margin-bottom: 10px;
            font-size: 12px;
            font-weight: 800;
            color: #0F172A;
            text-transform: uppercase;
            letter-spacing: 0.03em;
          }
          .col-box ul {
            margin: 0;
            padding-left: 15px;
            font-size: 11.5px;
            color: #475569;
          }
          .disclaimer {
            font-size: 10px;
            color: #94A3B8;
            border-top: 1px solid #E2E8F0;
            padding-top: 15px;
            margin-top: 40px;
            text-align: justify;
          }
          .footer-sign {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-top: 45px;
          }
          .sign-stamp {
            border: 2px dashed #0D9488;
            padding: 6px 12px;
            border-radius: 6px;
            color: #0D9488;
            font-family: 'Outfit', sans-serif;
            font-size: 11px;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            transform: rotate(-2deg);
          }
          @media print {
            body {
              padding: 0;
            }
            .no-print {
              display: none;
            }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo">vAI<span>dyam</span></div>
          <div class="report-title">
            <h1>CLINICAL REPORT ANALYSIS</h1>
            <p>Generated on ${dateStr}</p>
          </div>
        </div>

        <div class="metadata-grid">
          <div class="meta-item">
            <span>Patient ID</span>
            <strong>${user?.full_name || 'vAIdyam Guest User'}</strong>
          </div>
          <div class="meta-item">
            <span>Report Source File</span>
            <strong>${activeReport.file_name}</strong>
          </div>
          <div class="meta-item">
            <span>Analysis Mode</span>
            <strong>AI-Powered Lab Interpretation</strong>
          </div>
          <div class="meta-item">
            <span>Recommended Specialist</span>
            <strong>${activeReport.specialist_recommendation || 'General Practitioner'}</strong>
          </div>
        </div>

        ${alertsBlock}

        <h2>Executive Medical Summary</h2>
        <div class="summary-box">
          ${parsed && parsed.summary ? parsed.summary : 'No overall summary provided.'}
        </div>

        ${biomarkers.length > 0 ? `
          <h2>Biomarker Evaluation & Ranges</h2>
          <table>
            <thead>
              <tr>
                <th>Biomarker / Test Name</th>
                <th>Observed Value</th>
                <th>Reference Bounds</th>
                <th>Interpretation Status</th>
              </tr>
            </thead>
            <tbody>
              ${biomarkerRows}
            </tbody>
          </table>
        ` : ''}

        <div class="grid-col">
          ${precautionsHtml ? `
            <div class="col-box" style="border-top: 3px solid #D97706;">
              <h3 style="color: #D97706;">General Precautions</h3>
              <ul>
                ${precautionsHtml}
              </ul>
            </div>
          ` : ''}
          ${foodsHtml ? `
            <div class="col-box" style="border-top: 3px solid #059669;">
              <h3 style="color: #059669;">Recommended Dietary Guidelines</h3>
              <ul>
                ${foodsHtml}
              </ul>
            </div>
          ` : ''}
        </div>

        <div class="footer-sign">
          <div class="sign-stamp">
            🛡️ vAIdyam AI Verified
          </div>
          <div style="text-align: right; font-size: 11px; color: #64748B;">
            Report ID: ${activeReport.id}<br>
            Verification Code: VDYM-AI-${activeReport.id.substring(0, 8).toUpperCase()}
          </div>
        </div>

        <div class="disclaimer">
          <strong>Medical Advisory Disclaimer:</strong> vAIdyam is an AI-powered guidance platform and does not provide official medical diagnoses, treatments, or prescriptions. All generated range classifications and recommendations are based on automated lab report interpretations. Please consult with a qualified specialist or doctor to review this analysis summary.
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 300);
          }
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(content);
    printWindow.document.close();
  };

  // ─── FETCH USER REPORTS HISTORY ───
  const fetchReportsHistory = async (reset = false) => {
    if (!user?.id) return;
    setListLoading(true);
    const currentOffset = reset ? 0 : reportsOffset;
    try {
      const res = await api.get(`/api/reports/user/${user.id}?limit=20&offset=${currentOffset}`);
      if (reset) {
        setReportsList(res.data.reports);
      } else {
        setReportsList(prev => [...prev, ...res.data.reports]);
      }
      setReportsTotal(res.data.total);
      setReportsOffset(currentOffset + 20);
    } catch (err) {
      console.error(err);
      toast.error(t('failedRetrieveReports'));
    } finally {
      setListLoading(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === 'myreports') {
      fetchReportsHistory(true);
    }
  };

  const loadMoreReports = () => {
    fetchReportsHistory(false);
  };

  const deleteReport = async (reportId) => {
    if (!window.confirm(t('confirmDeleteReport'))) return;
    try {
      await api.delete(`/api/reports/${reportId}`);
      toast.success(t('reportDeleted'));
      setReportsList(prev => prev.filter(r => r.id !== reportId));
      setReportsTotal(prev => prev - 1);
    } catch (err) {
      console.error(err);
      toast.error(t('failedDeleteReport'));
    }
  };

  // ─── DOCTOR SHARING ───
  const openSharingModal = async () => {
    setSharingModalOpen(true);
    try {
      const res = await api.get('/api/doctors/?limit=50');
      setDoctorsList(res.data);
    } catch (err) {
      console.error(err);
      toast.error(t('failedLoadSpecialists'));
    }
  };

  const handleSearchDoctors = async (val) => {
    setDoctorSearchText(val);
    if (!val.trim()) {
      const res = await api.get('/api/doctors/?limit=50');
      setDoctorsList(res.data);
      return;
    }
    try {
      const res = await api.get(`/api/doctors/search/${val}`);
      setDoctorsList(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const shareReportWithDoctor = async () => {
    if (!selectedDoctorId || !activeReport?.id) return;
    setSharingLoading(true);
    try {
      await api.post('/api/notifications/request-doctor', {
        user_id: user.id,
        doctor_id: selectedDoctorId,
        report_id: activeReport.id,
      });
      const doc = doctorsList.find(d => d.id === selectedDoctorId);
      toast.success(t('requestSentNotify').replace('{name}', doc?.full_name || 'Specialist'));
      setSharingModalOpen(false);
      setSelectedDoctorId(null);
    } catch (err) {
      console.error(err);
      toast.error(t('failedShareReport'));
    } finally {
      setSharingLoading(false);
    }
  };

  // Parse Emergency Lines dynamically
  const getEmergencyAlerts = (aiSummary) => {
    if (!aiSummary || !aiSummary.includes('🚨 EMERGENCY ALERT:')) return null;
    const parts = aiSummary.split('\n');
    const alerts = [];
    for (const part of parts) {
      if (part.startsWith('🚨') || part.includes('CRITICAL') || part.includes('EMERGENCY')) {
        alerts.push(part.replace(/🚨|EMERGENCY ALERT:|CRITICAL:/gi, '').trim());
      }
    }
    return alerts;
  };

  const renderSummaryText = (aiSummary) => {
    if (!aiSummary) return '';
    // Strip the emergency prefix lines to render a clean AI text summary
    const lines = aiSummary.split('\n');
    const cleanLines = lines.filter(
      l => !l.includes('🚨 EMERGENCY ALERT:') && !l.startsWith('🚨') && !l.includes(' Seek Medical Attention')
    );
    return cleanLines.join('\n').trim();
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-fade-in">
      {/* Tab select bar */}
      <div className="flex border-b border-[#ffffff07] mb-6">
        <button
          onClick={() => handleTabChange('upload')}
          className={`pb-3 text-sm font-semibold transition-all relative px-6 ${
            activeTab === 'upload' ? 'text-teal font-bold' : 'text-[#8A9BC4] hover:text-[#EEF2FF]'
          }`}
        >
          {t('uploadNewReport')}
          {activeTab === 'upload' && (
            <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-teal rounded-full"></span>
          )}
        </button>
        <button
          onClick={() => handleTabChange('myreports')}
          className={`pb-3 text-sm font-semibold transition-all relative px-6 ${
            activeTab === 'myreports' ? 'text-teal font-bold' : 'text-[#8A9BC4] hover:text-[#EEF2FF]'
          }`}
        >
          {t('mySavedReports').replace('{count}', reportsTotal)}
          {activeTab === 'myreports' && (
            <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-teal rounded-full"></span>
          )}
        </button>
      </div>

      {activeTab === 'upload' ? (
        /* UPLOAD TAB */
        <div className="space-y-6">
          {/* Dropzone Container */}
          {!activeReport && !pollingReportId && (
            <div className="space-y-4">
              <div
                {...getRootProps()}
                className={`premium-card p-12 border-2 border-dashed flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200 ${
                  isDragActive
                    ? 'border-teal bg-teal/5 scale-[1.01] shadow-[0_0_20px_var(--teal-glow)]'
                    : 'border-[#ffffff0a] hover:border-teal/40 hover:bg-[#00C9A7]/2'
                }`}
              >
                <input {...getInputProps()} />
                <CloudUpload className="h-16 w-16 text-teal mb-4" />
                <h3 className="text-lg font-bold text-[#EEF2FF]">
                  {t('dragDropReport')}
                </h3>
                <p className="text-xs text-[#8A9BC4] mt-2 max-w-sm">
                  {t('supportsFormats')}
                </p>
              </div>

              {/* Selected file preview */}
              {file && (
                <div className="premium-card p-4 bg-navy-elevated/20 flex items-center justify-between border border-[#ffffff05] rounded-xl animate-fade-in">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-teal/10 rounded-lg text-teal">
                      <FileText size={20} />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-[#EEF2FF]">{file.name}</h4>
                      <p className="text-[10px] text-[#8A9BC4]">
                        {(file.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setFile(null)}
                    className="p-1 rounded-full text-[#8A9BC4] hover:text-[#FF5C5C] hover:bg-[#ffffff05] transition-colors"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}

              {file ? (
                <button onClick={uploadReport} className="w-full teal-btn py-3.5 text-sm flex items-center justify-center space-x-2">
                  <FileUp size={16} />
                  <span>{t('analyzeReportBtn')}</span>
                </button>
              ) : (
                <button 
                  onClick={handleDemoAnalysis}
                  className="w-full bg-navy-elevated/40 hover:bg-navy-elevated/80 border border-[#ffffff07] text-[#8A9BC4] hover:text-[#EEF2FF] py-3.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-2"
                >
                  <Sparkles size={14} className="text-teal animate-pulse" />
                  <span>Try Demo Report Analysis</span>
                </button>
              )}
            </div>
          )}

          {/* Progress / Loading Panel during Polling */}
          {pollingReportId && (
            <div className="space-y-6">
              {/* Active simulated status loader */}
              <div className="premium-card p-6 text-center flex flex-col items-center justify-center">
                <RefreshCw size={28} className="text-teal animate-spin mb-3" />
                <p className="text-sm font-bold text-[#EEF2FF]">{pollingStatusText}</p>
                <div className="h-1.5 w-full max-w-md bg-navy-elevated rounded-full overflow-hidden border border-[#ffffff07] mt-3">
                  <div
                    className="h-full bg-teal transition-all duration-500 rounded-full shadow-[0_0_10px_#00C9A7]"
                    style={{ width: `${pollingProgress}%` }}
                  ></div>
                </div>
              </div>

              {/* Shimmering glassmorphic skeleton loader simulating report sections */}
              <div className="space-y-4 animate-pulse">
                <div className="premium-card p-6 space-y-4">
                  <div className="h-4 bg-navy-elevated rounded w-1/4 skeleton-shimmer"></div>
                  <div className="h-16 bg-navy-elevated/40 rounded w-full skeleton-shimmer"></div>
                </div>
                <div className="premium-card p-6 space-y-4">
                  <div className="h-4 bg-navy-elevated rounded w-1/4 skeleton-shimmer"></div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="h-20 bg-navy-elevated/40 rounded skeleton-shimmer"></div>
                    <div className="h-20 bg-navy-elevated/40 rounded skeleton-shimmer"></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* RESULTS DISPLAY BOARD */}
          {activeReport && (
            <div className="space-y-6 animate-fade-in">
              {/* Emergency Banner top of results */}
              {getEmergencyAlerts(activeReport.ai_summary) && (
                <div className="bg-red-500/10 border border-red-500/40 rounded-xl p-5 space-y-4">
                  <div className="flex items-center space-x-3 text-red-400">
                    <AlertOctagon className="h-6 w-6" />
                    <h3 className="font-bold text-base">{t('criticalWarningsIdentified')}</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {getEmergencyAlerts(activeReport.ai_summary).map((warning, i) => (
                      <div key={i} className="bg-red-950/20 border border-red-500/10 p-3 rounded-lg text-xs text-red-200">
                        • {warning}
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => window.open('tel:102')}
                    className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg transition-all text-sm shadow-[0_0_15px_rgba(239,68,68,0.3)]"
                  >
                    {t('seekAttentionImmediately')}
                  </button>
                </div>
              )}

              {/* Main AI Summary Board */}
              <div className="premium-card p-6 md:p-8 space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[#ffffff05] pb-5 gap-4">
                  <div>
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal/10 text-teal border border-teal/20 uppercase">
                      {activeReport.report_type?.split('/')[1] || 'Document'}
                    </span>
                    <h3 className="text-xl font-bold font-display mt-2 text-[#EEF2FF]">
                      {activeReport.file_name}
                    </h3>
                  </div>

                  <div className="flex items-center space-x-3">
                    <button
                      onClick={downloadPdfReport}
                      className="px-4 py-2 bg-navy-elevated border border-[#ffffff07] text-[#8A9BC4] hover:text-[#EEF2FF] rounded-lg text-xs font-bold transition-all flex items-center space-x-1.5"
                    >
                      <Download size={12} className="text-teal" />
                      <span>Download PDF</span>
                    </button>
                    <button
                      onClick={openSharingModal}
                      className="px-4 py-2 bg-teal text-black rounded-lg text-xs font-bold transition-all flex items-center space-x-1.5 shadow-[0_0_10px_var(--teal-glow)] hover:bg-teal-dim"
                    >
                      <Send size={12} />
                      <span>{t('sendToDoctor')}</span>
                    </button>
                    <button
                      onClick={() => {
                        setFile(null);
                        setActiveReport(null);
                        navigate('/dashboard/reports');
                      }}
                      className="px-4 py-2 bg-navy-elevated border border-[#ffffff07] text-xs font-bold text-[#8A9BC4] hover:text-[#EEF2FF] rounded-lg transition-all"
                    >
                      {t('analyzeAnother')}
                    </button>
                  </div>
                </div>

                {/* AI Summary Text */}
                {(() => {
                  const parsed = parseAiSummary(activeReport.ai_summary);
                  const showStructured = parsed && (parsed.summary || parsed.findings || parsed.precautions || parsed.foods);
                  return showStructured ? (
                    <div className="space-y-6">
                      {/* 1. Summary Card */}
                      {parsed.summary && (
                        <div className="space-y-3">
                          <h4 className="text-xs font-bold text-teal uppercase tracking-widest flex items-center space-x-1.5">
                            <Activity size={14} className="text-teal" />
                            <span>{t('summaryOverallReport')}</span>
                          </h4>
                          <div className="text-sm text-[#EEF2FF] leading-relaxed whitespace-pre-line bg-navy-elevated/20 p-5 rounded-xl border border-[#ffffff03]">
                            {parsed.summary}
                          </div>
                        </div>
                      )}

                      {/* 2. Findings Card */}
                      {parsed.findings && (
                        <div className="space-y-4">
                          <h4 className="text-xs font-bold text-teal uppercase tracking-widest flex items-center space-x-1.5">
                            <ClipboardList size={14} className="text-teal" />
                            <span>{t('keyFindings')}</span>
                          </h4>

                          {/* Visual biomarker range gauges list */}
                          {parseBiomarkers(parsed.findings).length > 0 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-2">
                              {parseBiomarkers(parsed.findings).map((bio, idx) => (
                                <BiomarkerVisualGauge key={idx} {...bio} />
                              ))}
                            </div>
                          )}

                          <div className="text-sm text-[#8A9BC4] leading-relaxed whitespace-pre-line bg-navy-elevated/20 p-5 rounded-xl border border-[#ffffff03]">
                            {parsed.findings}
                          </div>
                        </div>
                      )}

                      {/* 3. Recommendations Grid (Precautions & Foods) */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Precautions Box */}
                        {parsed.precautions && (
                          <div className="premium-card p-5 border-t-2 border-amber-500/50 space-y-3 bg-amber-500/5">
                            <h4 className="text-xs font-bold text-amber-400 uppercase tracking-widest flex items-center space-x-1.5">
                              <ShieldAlert size={14} />
                              <span>{t('generalPrecautions')}</span>
                            </h4>
                            <div className="text-xs text-[#8A9BC4] leading-relaxed whitespace-pre-line">
                              {parsed.precautions}
                            </div>
                          </div>
                        )}

                        {/* Foods Box */}
                        {parsed.foods && (
                          <div className="premium-card p-5 border-t-2 border-emerald-500/50 space-y-3 bg-emerald-500/5">
                            <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-widest flex items-center space-x-1.5">
                              <Apple size={14} />
                              <span>{t('recommendedFoods')}</span>
                            </h4>
                            <div className="text-xs text-[#8A9BC4] leading-relaxed whitespace-pre-line">
                              {parsed.foods}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold text-teal uppercase tracking-widest flex items-center space-x-1">
                        <Sparkles size={14} />
                        <span>{t('aiDiagnosisSummary')}</span>
                      </h4>
                      <div className="text-sm text-[#8A9BC4] leading-relaxed whitespace-pre-line bg-navy-elevated/20 p-5 rounded-xl border border-[#ffffff03]">
                        {renderSummaryText(activeReport.ai_summary)}
                      </div>
                    </div>
                  );
                })()}

                {/* Specialist Recommendation component */}
                {activeReport.specialist_recommendation && (
                  <div className="bg-teal/5 border border-teal/20 rounded-xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                      <span className="text-xs text-[#8A9BC4]">{t('recommendedSpeciality')}</span>
                      <div className="mt-1">
                        <SpecialistBadge specialist={activeReport.specialist_recommendation} />
                      </div>
                    </div>
                    <button
                      onClick={() => navigate(`/dashboard/doctors?specialization=${activeReport.specialist_recommendation}`)}
                      className="text-xs font-bold text-teal hover:underline flex items-center space-x-1.5"
                    >
                      <span>{t('findClinicsNear').replace('{specialty}', activeReport.specialist_recommendation)}</span>
                      <ArrowRight size={12} />
                    </button>
                  </div>
                )}

                {/* OCR text accordion */}
                {activeReport.ocr_text && (
                  <div className="border-t border-[#ffffff05] pt-5">
                    <button
                      onClick={() => setOcrExpanded(!ocrExpanded)}
                      className="flex items-center justify-between w-full text-xs font-bold text-[#8A9BC4] uppercase tracking-wider hover:text-[#EEF2FF] transition-all"
                    >
                      <span>{t('viewRawOcr')}</span>
                      {ocrExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                    {ocrExpanded && (
                      <div className="mt-4 bg-[#080D1A] border border-[#ffffff04] rounded-lg p-4 font-mono text-xs text-[#5A6A8E] max-h-60 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                        {activeReport.ocr_text}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* MY REPORTS TAB */
        <div className="space-y-4 animate-fade-in">
          {reportsList.length === 0 && !listLoading ? (
            <div className="premium-card p-12 text-center flex flex-col items-center justify-center">
              <FileText className="h-12 w-12 text-[#5A6A8E] mb-4" />
              <h4 className="font-semibold text-sm text-[#EEF2FF]">{t('noReportsFound')}</h4>
              <p className="text-xs text-[#8A9BC4] mt-1 max-w-xs">
                {t('noReportsFoundDesc')}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reportsList.map((report) => {
                const isPdf = report.report_type?.includes('pdf') || report.file_name?.endsWith('.pdf');
                const isEmergency = report.ai_summary?.includes('🚨 EMERGENCY ALERT');
                
                return (
                  <div
                    key={report.id}
                    className="premium-card p-5 hover:border-teal/30 transition-all flex flex-col justify-between space-y-4"
                  >
                    <div className="flex items-start justify-between min-w-0">
                      <div className="flex items-center space-x-3 min-w-0">
                        <div className={`p-2 rounded-lg ${isPdf ? 'bg-red-500/10 text-red-400' : 'bg-blue-500/10 text-blue-400'}`}>
                          {isPdf ? <FileText size={20} /> : <FileImage size={20} />}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-sm font-semibold truncate text-[#EEF2FF] max-w-[200px]">
                            {report.file_name}
                          </h4>
                          <p className="text-[10px] text-[#8A9BC4] mt-0.5">
                            {t('uploadedOn').replace('{date}', new Date(report.uploaded_at).toLocaleDateString())}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => deleteReport(report.id)}
                        className="text-[#8A9BC4] hover:text-[#FF5C5C] p-1.5 rounded-lg hover:bg-red-500/10 transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#ffffff04]">
                      <div className="flex items-center space-x-2">
                        {isEmergency ? (
                          <EmergencyBadge />
                        ) : report.specialist_recommendation ? (
                          <SpecialistBadge specialist={report.specialist_recommendation} />
                        ) : (
                          <span className="text-[10px] text-[#5A6A8E]">{t('noRecommendation')}</span>
                        )}
                      </div>

                      <button
                        onClick={() => {
                          setActiveReport(report);
                          setActiveTab('upload');
                          navigate(`/dashboard/reports/${report.id}`);
                        }}
                        className="px-3 py-1 bg-teal text-black text-xs font-bold rounded hover:bg-teal-dim transition-all"
                      >
                        {t('viewResults')}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Load More Trigger */}
          {reportsList.length < reportsTotal && (
            <button
              onClick={loadMoreReports}
              disabled={listLoading}
              className="w-full py-3 bg-[#ffffff03] border border-[#ffffff07] hover:border-teal text-teal text-xs font-bold rounded-xl transition-all flex items-center justify-center space-x-2"
            >
              {listLoading ? t('processing') : t('loadMoreReports')}
            </button>
          )}
        </div>
      )}

      {/* ─── DOCTOR SHARING MODAL ─── */}
      {sharingModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="premium-card bg-navy-elevated p-6 w-full max-w-lg border border-[#ffffff0a] shadow-2xl relative">
            <button
              onClick={() => {
                setSharingModalOpen(false);
                setSelectedDoctorId(null);
              }}
              className="absolute top-4 right-4 text-[#8A9BC4] hover:text-[#EEF2FF]"
            >
              <X size={18} />
            </button>

            <h3 className="text-lg font-bold font-display text-[#EEF2FF] mb-4">
              {t('shareReportWithDoctor')}
            </h3>

            {/* Search inputs */}
            <div className="relative mb-4">
              <Search className="absolute left-3 top-3.5 text-[#5A6A8E] h-4 w-4" />
              <input
                type="text"
                placeholder={t('searchDocPlaceholder')}
                value={doctorSearchText}
                onChange={(e) => handleSearchDoctors(e.target.value)}
                className="w-full bg-navy border border-[#ffffff07] rounded-lg pl-9 pr-4 py-2.5 text-sm text-[#EEF2FF] placeholder-[#5A6A8E] focus:outline-none focus:border-teal transition-all"
              />
            </div>

            {/* Doctor listing queue */}
            <div className="space-y-2 max-h-60 overflow-y-auto mb-6 pr-1">
              {doctorsList.length === 0 ? (
                <div className="text-center py-6 text-xs text-[#5A6A8E]">{t('noDoctorsFound')}</div>
              ) : (
                doctorsList.map((doc) => (
                  <div
                    key={doc.id}
                    onClick={() => setSelectedDoctorId(doc.id)}
                    className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all ${
                      selectedDoctorId === doc.id
                        ? 'bg-teal/10 border-teal'
                        : 'bg-navy/30 border-[#ffffff04] hover:bg-navy/50'
                    }`}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <DoctorAvatar name={doc.full_name} size="sm" />
                      <div className="min-w-0">
                        <h4 className="text-sm font-semibold truncate text-[#EEF2FF]">
                          {doc.full_name}
                        </h4>
                        <span className="text-[10px] text-teal font-medium uppercase">
                          {doc.specialization}
                        </span>
                        {doc.hospital_name && (
                          <p className="text-[10px] text-[#8A9BC4] truncate">{doc.hospital_name}</p>
                        )}
                      </div>
                    </div>

                    {selectedDoctorId === doc.id && (
                      <div className="h-5 w-5 bg-teal text-black rounded-full flex items-center justify-center">
                        <Check size={12} />
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Confirm send row */}
            <div className="flex space-x-3">
              <button
                onClick={() => {
                  setSharingModalOpen(false);
                  setSelectedDoctorId(null);
                }}
                className="flex-1 py-2.5 bg-navy border border-[#ffffff07] text-[#8A9BC4] rounded-lg text-xs font-bold hover:text-[#EEF2FF] transition-all"
              >
                {t('cancel')}
              </button>
              <button
                disabled={!selectedDoctorId || sharingLoading}
                onClick={shareReportWithDoctor}
                className="flex-1 py-2.5 bg-teal text-black rounded-lg text-xs font-bold hover:bg-teal-dim disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {sharingLoading ? t('sharing') : t('confirmShare')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
