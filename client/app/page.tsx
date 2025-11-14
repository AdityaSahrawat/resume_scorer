'use client';


import { useState, useRef } from 'react';
import LoadingSpinner from './loadingSpinner';


interface ResumeResult {
  resume_name: string;
  skills_score: number;
  projects_score: number;
  experience_score: number;
  final_score: number;
  error?: string;
}


export default function Home() {
  const [jobDescription, setJobDescription] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<ResumeResult[]>([]);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const api = process.env.NEXT_PUBLIC_API

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      const pdfFiles = files.filter(file => file.type === 'application/pdf');
      setSelectedFiles(pdfFiles);
      setError('');
    }
  };


  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
   
    const files = Array.from(e.dataTransfer.files);
    const pdfFiles = files.filter(file => file.type === 'application/pdf');
    setSelectedFiles(pdfFiles);
    setError('');
  };


  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };


  const handleSubmit = async () => {
    if (jobDescription.trim().length < 50) {
      setError('Job description must be at least 50 characters');
      return;
    }


    if (selectedFiles.length === 0) {
      setError('Please upload at least one PDF resume');
      return;
    }


    setIsLoading(true);
    setError('');
    setResults([]);


    try {
      const formData = new FormData();
      formData.append('job_description', jobDescription);
     
      selectedFiles.forEach(file => {
        formData.append('resumes', file);
      });


      const response = await fetch(`${api}/score`, {
        method: 'POST',
        body: formData,
      });


      if (!response.ok) {
        throw new Error('Failed to score resumes');
      } 


      const data = await response.json();
      setResults(data.results || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="text-5xl">🧠</div>
            <h1 className="text-4xl font-bold text-gray-800">Resume-JD Scorer</h1>
          </div>
          <p className="text-gray-600 text-lg">AI-powered resume matching using semantic similarity</p>
        </div>


        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          {/* Job Description Section */}
          <div className="mb-6">
            <label htmlFor="jobDescription" className="block text-gray-700 font-semibold mb-2">
              Job Description
            </label>
            <textarea
              id="jobDescription"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste your job description here..."
              className="w-full h-64 p-4 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-blue-500 resize-none transition-colors"
              disabled={isLoading}
            />
            <p className="text-sm text-gray-500 mt-2">
              Minimum 50 characters required
            </p>
          </div>


          {/* Upload Section */}
          <div className="mb-6">
            <label className="block text-gray-700 font-semibold mb-2">
              Upload Resumes (PDF)
            </label>
            <div
              onClick={() => fileInputRef.current?.click()}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all"
            >
              <div className="text-gray-400 mb-4">
                <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <p className="text-blue-600 font-medium mb-1">Click to upload PDFs</p>
              <p className="text-gray-500 text-sm">or drag and drop</p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                multiple
                onChange={handleFileChange}
                className="hidden"
                disabled={isLoading}
              />
            </div>
            {selectedFiles.length > 0 && (
              <div className="mt-4">
                <p className="text-sm text-gray-600 font-medium mb-2">
                  Selected files ({selectedFiles.length}):
                </p>
                <div className="space-y-1">
                  {selectedFiles.map((file, idx) => (
                    <div key={idx} className="text-sm text-gray-700 bg-gray-50 px-3 py-2 rounded flex items-center gap-2">
                      <span className="text-red-500">📄</span>
                      {file.name}
                      <span className="text-gray-400 ml-auto">
                        ({(file.size / 1024).toFixed(1)} KB)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>


          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {error}
            </div>
          )}


          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            disabled={isLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 rounded-lg transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-3"
          >
            {isLoading ? (
              <>
                <LoadingSpinner />
                Processing...
              </>
            ) : (
              'Score Resumes'
            )}
          </button>
        </div>


        {/* Results Section */}
        {results.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Results</h2>
            <div className="space-y-4">
              {results.map((result, idx) => (
                <div
                  key={idx}
                  className="border-2 border-gray-200 rounded-lg p-6 hover:border-blue-400 transition-colors"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-800">
                      {idx + 1}. {result.resume_name}
                    </h3>
                    <div className="text-3xl font-bold text-blue-600">
                      {(result.final_score * 100).toFixed(1)}%
                    </div>
                  </div>
                 
                  {result.error ? (
                    <p className="text-red-500">{result.error}</p>
                  ) : (
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <p className="text-sm text-gray-500 mb-1">Skills</p>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-green-500 h-2 rounded-full"
                              style={{ width: `${result.skills_score * 100}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium text-gray-700">
                            {(result.skills_score * 100).toFixed(0)}%
                          </span>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 mb-1">Projects</p>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-500 h-2 rounded-full"
                              style={{ width: `${result.projects_score * 100}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium text-gray-700">
                            {(result.projects_score * 100).toFixed(0)}%
                          </span>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 mb-1">Experience</p>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-purple-500 h-2 rounded-full"
                              style={{ width: `${result.experience_score * 100}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium text-gray-700">
                            {(result.experience_score * 100).toFixed(0)}%
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}


        {/* Footer */}
        <div className="text-center mt-8 text-gray-600">
          <p>Powered by InstructorXL AI Model</p>
        </div>
      </div>
    </div>
  );
}
