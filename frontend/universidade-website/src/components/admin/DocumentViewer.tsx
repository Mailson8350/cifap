import { useState, useEffect } from 'react';
import { X, Download, Eye, FileText, Image, File } from 'lucide-react';

interface DocumentViewerProps {
  documentUrl: string;
  documentType: string;
  fileName: string;
  onClose: () => void;
}

const DocumentViewer = ({ documentUrl, documentType, fileName, onClose }: DocumentViewerProps) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Verificar se a URL está correta
  const getImageUrl = () => {
    if (documentUrl.startsWith('http')) {
      return documentUrl;
    }
    // Se não for uma URL completa, adicionar o domínio do backend
    const baseUrl = import.meta.env.VITE_API_URL
      ? import.meta.env.VITE_API_URL.replace(/\/?api\/?$/, '')
      : 'http://localhost:5000';
    const cleanUrl = documentUrl.startsWith('/') ? documentUrl : `/${documentUrl}`;
    return `${baseUrl}${cleanUrl}`;
  };

  // Testar se a URL é acessível
  const testImageUrl = async () => {
    const url = getImageUrl();
    try {
      const response = await fetch(url, { method: 'HEAD' });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      return true;
    } catch (error) {
      console.error('Erro ao testar URL:', error);
      return false;
    }
  };

  const getFileIcon = () => {
    if (documentType.startsWith('image/')) {
      return <Image className="w-8 h-8 text-blue-500" />;
    }
    if (documentType.includes('pdf')) {
      return <FileText className="w-8 h-8 text-red-500" />;
    }
    return <File className="w-8 h-8 text-gray-500" />;
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = documentUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImageLoad = () => {
    setLoading(false);
  };

  // Testar URL quando o componente carrega
  useEffect(() => {
    const checkUrl = async () => {
      const isAccessible = await testImageUrl();
      if (!isAccessible) {
        setError(`URL não acessível: ${getImageUrl()}`);
        setLoading(false);
      }
    };
    
    if (documentType.startsWith('image/')) {
      checkUrl();
    }
  }, [documentUrl, documentType]);

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    setLoading(false);
    console.error('Erro ao carregar imagem:', e);
    console.error('URL da imagem:', getImageUrl());
    setError(`Erro ao carregar imagem: ${getImageUrl()}`);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl max-h-[90vh] w-full mx-4">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            {getFileIcon()}
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{fileName}</h3>
              <p className="text-sm text-gray-500">{documentType}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleDownload}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              title="Download"
            >
              <Download className="w-5 h-5" />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              title="Fechar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 overflow-auto max-h-[calc(90vh-80px)]">
          {documentType.startsWith('image/') ? (
            <div className="flex justify-center">
              {loading && (
                <div className="flex items-center justify-center h-64">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              )}
              {error && (
                <div className="flex items-center justify-center h-64 text-red-500">
                  <div className="text-center">
                    <p className="mb-2">{error}</p>
                    <p className="text-sm text-gray-500">URL: {getImageUrl()}</p>
                    <button
                      onClick={() => window.open(getImageUrl(), '_blank')}
                      className="mt-2 bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                    >
                      Abrir em nova aba
                    </button>
                  </div>
                </div>
              )}
              <img
                src={getImageUrl()}
                alt={fileName}
                className={`max-w-full max-h-[70vh] object-contain ${loading ? 'hidden' : ''}`}
                onLoad={handleImageLoad}
                onError={handleImageError}
              />
            </div>
          ) : (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 mb-4">Visualização não disponível para este tipo de arquivo</p>
                <button
                  onClick={handleDownload}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2 mx-auto"
                >
                  <Download className="w-4 h-4" />
                  <span>Download</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DocumentViewer; 