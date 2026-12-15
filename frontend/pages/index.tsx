import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useRouter } from 'next/router';
import toast from 'react-hot-toast';
import { Upload, FileText, CheckCircle, ArrowRight, Zap } from 'lucide-react';
import { uploadResume } from '../components/api';
import { useApp } from '../components/AppContext';
import { Spinner, AgentStep, SectionHeader } from '../components/UI';
import clsx from 'clsx';

type AgentStatus = 'pending' | 'running' | 'done' | 'error';

export default function UploadPage() {
  const { setResume } = useApp();
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [steps, setSteps] = useState<Record<string, AgentStatus>>({
    'PDF Extraction': 'pending',
    'Profile Agent': 'pending',
    'Skill Analysis': 'pending',
    'Embedding Generation': 'pending',
  });

  const onDrop = useCallback((accepted: File[]) => {
    if (accepted.length) setFile(accepted[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
  });

  const setStep = (name: string, status: AgentStatus) =>
    setSteps(prev => ({ ...prev, [name]: status }));

  async function handleUpload() {
    if (!file) return;
    setLoading(true);

    try {
      setStep('PDF Extraction', 'running');
      await new Promise(r => setTimeout(r, 600));
      setStep('PDF Extraction', 'done');

      setStep('Profile Agent', 'running');
      const result = await uploadResume(file);
      setStep('Profile Agent', 'done');

      setStep('Skill Analysis', 'running');
      await new Promise(r => setTimeout(r, 400));
      setStep('Skill Analysis', 'done');

      setStep('Embedding Generation', 'running');
      await new Promise(r => setTimeout(r, 300));
      setStep('Embedding Generation', 'done');

      setResume(result);
      toast.success(`Extracted ${result.skills.length} skills from your resume`);
      setTimeout(() => router.push('/profile'), 600);
    } catch (err: any) {
      const msg = err?.response?.data?.detail || 'Upload failed';
      toast.error(msg);
      Object.keys(steps).forEach(k => {
        if (steps[k] === 'running') setStep(k, 'error');
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen px-8 py-10 max-w-4xl">
      <SectionHeader
        title="UPLOAD RESUME"
        subtitle="Drop your PDF resume and our AI agents will extract your complete skill profile."
      />

      {/* Drop zone */}
      <div
        {...getRootProps()}
        className={clsx(
          'card p-12 text-center cursor-pointer transition-all duration-200 mb-6',
          isDragActive && 'border-acid scale-[1.01]',
          file && 'border-electric',
        )}
        style={file ? { borderColor: 'var(--electric)' } : isDragActive ? { borderColor: 'var(--acid)' } : {}}
      >
        <input {...getInputProps()} />
        {file ? (
          <div className="flex flex-col items-center gap-3">
            <CheckCircle size={40} style={{ color: 'var(--electric)' }} />
            <p className="font-semibold">{file.name}</p>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              {(file.size / 1024).toFixed(1)} KB · Ready to upload
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
                 style={{ background: 'rgba(200,241,53,0.08)', border: '1px solid rgba(200,241,53,0.2)' }}>
              <Upload size={24} style={{ color: 'var(--acid)' }} />
            </div>
            <div>
              <p className="font-medium">Drop your resume PDF here</p>
              <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
                or click to browse · PDF only · max 10 MB
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Agent pipeline display */}
      {(loading || Object.values(steps).some(s => s !== 'pending')) && (
        <div className="card p-5 mb-6">
          <p className="text-xs font-mono uppercase tracking-widest mb-4"
             style={{ color: 'var(--text-muted)' }}>
            Agent Pipeline
          </p>
          <div className="space-y-2">
            {Object.entries(steps).map(([name, status]) => (
              <AgentStep key={name} name={name} status={status} />
            ))}
          </div>
        </div>
      )}

      <button
        className="btn-acid w-full justify-center py-3 text-base"
        onClick={handleUpload}
        disabled={!file || loading}
      >
        {loading ? <><Spinner size={16} /> Processing...</> : <><Zap size={16} /> Analyse Resume</>}
      </button>

      {/* How it works */}
      <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { n: '01', t: 'PDF Parse', d: 'Extract raw text from your resume' },
          { n: '02', t: 'Profile Agent', d: 'AI identifies skills, tools & experience' },
          { n: '03', t: 'Gap Analysis', d: 'Compare against any target role' },
          { n: '04', t: 'Job Match', d: 'Rank openings by your skill fit' },
        ].map(({ n, t, d }) => (
          <div key={n} className="card p-4">
            <span className="display text-2xl" style={{ color: 'var(--acid)' }}>{n}</span>
            <p className="font-semibold text-sm mt-2">{t}</p>
            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{d}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
