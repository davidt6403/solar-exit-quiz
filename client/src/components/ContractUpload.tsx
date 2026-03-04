/**
 * Contract Upload Component
 * Allows users to upload their solar contract PDF during enrollment
 */

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { trpc } from '@/lib/trpc';
import { 
  Upload, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  X,
  Loader2 
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ContractUploadProps {
  onUploadComplete?: (url: string, fileName: string) => void;
  leadEmail?: string;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];

export function ContractUpload({ onUploadComplete, leadEmail }: ContractUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [uploadedUrl, setUploadedUrl] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadMutation = trpc.upload.contract.useMutation({
    onSuccess: (data) => {
      if (data.success && data.url) {
        setUploadStatus('success');
        setUploadedUrl(data.url);
        onUploadComplete?.(data.url, data.fileName || file?.name || 'contract');
      } else {
        setUploadStatus('error');
        setErrorMessage(data.error || 'Upload failed');
      }
    },
    onError: (error) => {
      setUploadStatus('error');
      setErrorMessage(error.message || 'Upload failed');
    },
  });

  const handleFileSelect = (selectedFile: File) => {
    // Validate file type
    if (!ALLOWED_TYPES.includes(selectedFile.type)) {
      setErrorMessage('Please upload a PDF or image file (JPG, PNG)');
      return;
    }

    // Validate file size
    if (selectedFile.size > MAX_FILE_SIZE) {
      setErrorMessage('File size must be less than 10MB');
      return;
    }

    setFile(selectedFile);
    setErrorMessage('');
    setUploadStatus('idle');
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploadStatus('uploading');
    setErrorMessage('');

    try {
      // Convert file to base64
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = (reader.result as string).split(',')[1];
        
        uploadMutation.mutate({
          fileName: file.name,
          fileData: base64,
          contentType: file.type,
          leadEmail: leadEmail,
        });
      };
      reader.onerror = () => {
        setUploadStatus('error');
        setErrorMessage('Failed to read file');
      };
      reader.readAsDataURL(file);
    } catch (error) {
      setUploadStatus('error');
      setErrorMessage('Failed to upload file');
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    setUploadStatus('idle');
    setUploadedUrl('');
    setErrorMessage('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-4">
      <label className="block text-sm font-medium text-white/90 mb-2">
        Upload Your Solar Contract (Optional)
      </label>
      
      <AnimatePresence mode="wait">
        {uploadStatus === 'success' ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="p-4 rounded-xl border border-green-500/30 bg-green-500/10"
          >
            <div className="flex items-center gap-3">
              <CheckCircle className="w-6 h-6 text-green-400" />
              <div className="flex-1">
                <p className="text-green-400 font-medium">Contract Uploaded Successfully</p>
                <p className="text-sm text-green-400/70">{file?.name}</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRemoveFile}
                className="text-green-400/70 hover:text-green-400"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Drop Zone */}
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`
                relative p-6 rounded-xl border-2 border-dashed cursor-pointer
                transition-all duration-300
                ${dragActive 
                  ? 'border-primary bg-primary/10' 
                  : 'border-primary/30 hover:border-primary/50 bg-black/30'
                }
              `}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleInputChange}
                className="hidden"
              />
              
              <div className="flex flex-col items-center gap-3 text-center">
                <div 
                  className="w-12 h-12 rounded-full flex items-center justify-center"
                  style={{
                    background: 'linear-gradient(135deg, rgba(212, 168, 83, 0.2) 0%, rgba(212, 168, 83, 0.1) 100%)',
                  }}
                >
                  <Upload className="w-6 h-6 text-primary" />
                </div>
                
                {file ? (
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-primary" />
                    <span className="text-white/90">{file.name}</span>
                    <span className="text-muted-foreground text-sm">
                      ({(file.size / 1024 / 1024).toFixed(2)} MB)
                    </span>
                  </div>
                ) : (
                  <>
                    <p className="text-white/90">
                      Drag & drop your contract here, or <span className="text-primary">browse</span>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      PDF, JPG, or PNG up to 10MB
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 mt-3 text-red-400 text-sm"
              >
                <AlertCircle className="w-4 h-4" />
                <span>{errorMessage}</span>
              </motion.div>
            )}

            {/* Upload Button */}
            {file && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4"
              >
                <Button
                  onClick={handleUpload}
                  disabled={uploadStatus === 'uploading'}
                  className="w-full py-3 bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30"
                >
                  {uploadStatus === 'uploading' ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Contract
                    </>
                  )}
                </Button>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <p className="text-xs text-muted-foreground">
        Uploading your contract helps us review your case faster. Your documents are encrypted and secure.
      </p>
    </div>
  );
}
