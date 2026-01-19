import React, { useState } from 'react';
import { Upload, Download, FileText, AlertCircle, CheckCircle } from 'lucide-react';
import * as mammoth from 'mammoth';

export default function DocxWordExtractor() {
  const [file, setFile] = useState(null);
  const [wordLimit, setWordLimit] = useState(200000);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.name.endsWith('.docx')) {
      setFile(selectedFile);
      setError(null);
      setResult(null);
    } else {
      setError('Please select a valid .docx file');
      setFile(null);
    }
  };

  const processFile = async () => {
    if (!file) return;

    setProcessing(true);
    setError(null);
    setResult(null);

    try {
      // Read the file as array buffer
      const arrayBuffer = await file.arrayBuffer();

      // Extract text from DOCX
      const result = await mammoth.extractRawText({ arrayBuffer });
      const fullText = result.value;

      // Split into words and take first N words
      const words = fullText.split(/\s+/).filter(word => word.length > 0);
      const extractedWords = words.slice(0, wordLimit);
      const extractedText = extractedWords.join(' ');

      setResult({
        text: extractedText,
        wordCount: extractedWords.length,
        originalWordCount: words.length
      });
    } catch (err) {
      setError(`Error processing file: ${err.message}`);
    } finally {
      setProcessing(false);
    }
  };

  const downloadResult = () => {
    if (!result) return;

    const blob = new Blob([result.text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `first_${wordLimit}_words.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <FileText className="w-12 h-12 text-indigo-600" />
            <h1 className="text-4xl font-bold text-gray-800">DOCX Word Extractor</h1>
          </div>
          <p className="text-gray-600">Extract the first N words from any Word document</p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* Word Limit Input */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Word Limit
            </label>
            <input
              type="number"
              value={wordLimit}
              onChange={(e) => setWordLimit(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 focus:outline-none transition-colors"
              min="1"
            />
            <p className="text-sm text-gray-500 mt-1">Number of words to extract (default: 200,000)</p>
          </div>

          {/* File Upload */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Upload DOCX File
            </label>
            <div className="relative">
              <input
                type="file"
                accept=".docx"
                onChange={handleFileChange}
                className="hidden"
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                className="flex items-center justify-center gap-3 w-full px-6 py-8 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-indigo-500 hover:bg-indigo-50 transition-all"
              >
                <Upload className="w-8 h-8 text-gray-400" />
                <div className="text-center">
                  <p className="text-gray-700 font-medium">
                    {file ? file.name : 'Click to upload or drag and drop'}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">DOCX files only</p>
                </div>
              </label>
            </div>
          </div>

          {/* Process Button */}
          <button
            onClick={processFile}
            disabled={!file || processing}
            className="w-full bg-indigo-600 text-white py-4 rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            {processing ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Processing...
              </>
            ) : (
              <>
                <FileText className="w-5 h-5" />
                Extract Words
              </>
            )}
          </button>

          {/* Error Message */}
          {error && (
            <div className="mt-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-red-800">Error</p>
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            </div>
          )}

          {/* Success Result */}
          {result && (
            <div className="mt-6 space-y-4">
              <div className="p-4 bg-green-50 border-l-4 border-green-500 rounded-lg flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-semibold text-green-800">Success!</p>
                  <p className="text-green-700 text-sm">
                    Extracted {result.wordCount.toLocaleString()} words from {result.originalWordCount.toLocaleString()} total words
                  </p>
                </div>
              </div>

              {/* Preview */}
              <div className="border-2 border-gray-200 rounded-lg p-4 max-h-64 overflow-y-auto bg-gray-50">
                <p className="text-sm text-gray-700 whitespace-pre-wrap">
                  {result.text.substring(0, 500)}...
                </p>
              </div>

              {/* Download Button */}
              <button
                onClick={downloadResult}
                className="w-full bg-green-600 text-white py-4 rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
              >
                <Download className="w-5 h-5" />
                Download as TXT File
              </button>
            </div>
          )}
        </div>

        {/* Info Footer */}
        <div className="mt-6 text-center text-sm text-gray-600">
          <p>All processing happens in your browser. Your files are never uploaded to any server.</p>
        </div>
      </div>
    </div>
  );
}