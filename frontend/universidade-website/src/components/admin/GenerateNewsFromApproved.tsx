import { useState, useEffect } from 'react';
import { X, FileText, Eye, CheckCircle, Loader2 } from 'lucide-react';
import { Application } from '../../lib/api/applicationService';
import { newsService, CreateNewsData } from '../../lib/api/newsService';
import { formatApprovedList, generateSuggestedTitle, FormatOptions, ListFormat } from '../../lib/utils/approvedListFormatter';

interface GenerateNewsFromApprovedProps {
  applications: Application[];
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (newsId: number) => void;
}

const GenerateNewsFromApproved: React.FC<GenerateNewsFromApprovedProps> = ({
  applications,
  isOpen,
  onClose,
  onSuccess
}) => {
  const [title, setTitle] = useState('');
  const [format, setFormat] = useState<ListFormat>('detailed');
  const [introText, setIntroText] = useState('');
  const [conclusionText, setConclusionText] = useState('');
  const [groupByCourse, setGroupByCourse] = useState(false);
  const [sortAlphabetically, setSortAlphabetically] = useState(true);
  const [status, setStatus] = useState<'rascunho' | 'publicado'>('rascunho');
  const [preview, setPreview] = useState('');
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Gerar título sugerido quando abrir
  useEffect(() => {
    if (isOpen && applications.length > 0 && !title) {
      setTitle(generateSuggestedTitle(applications));
    }
  }, [isOpen, applications, title]);

  // Atualizar preview quando mudar opções
  useEffect(() => {
    if (applications.length > 0) {
      const options: FormatOptions = {
        format,
        introText,
        conclusionText,
        groupByCourse: groupByCourse && format !== 'simple',
        sortAlphabetically
      };
      setPreview(formatApprovedList(applications, options));
    } else {
      setPreview('<p style="color: #6b7280;">Nenhum candidato aprovado selecionado.</p>');
    }
  }, [format, introText, conclusionText, groupByCourse, sortAlphabetically, applications]);

  const handleGenerate = async () => {
    if (!title.trim()) {
      setError('O título é obrigatório');
      return;
    }

    if (applications.length === 0) {
      setError('Selecione pelo menos um candidato aprovado');
      return;
    }

    try {
      setGenerating(true);
      setError(null);

      const options: FormatOptions = {
        format,
        introText,
        conclusionText,
        groupByCourse: groupByCourse && format !== 'simple',
        sortAlphabetically
      };

      const content = formatApprovedList(applications, options);

      // Obter ID do usuário atual (pode ser do localStorage ou contexto)
      const userStr = localStorage.getItem('user');
      let autorId = 1; // Default
      if (userStr) {
        try {
          const user = JSON.parse(userStr);
          autorId = user.id || 1;
        } catch {
          // Usar default
        }
      }

      const newsData: CreateNewsData = {
        titulo: title.trim(),
        conteudo: content,
        autor_id: autorId,
        status
      };

      const createdNews = await newsService.createNews(newsData);

      if (createdNews && onSuccess) {
        onSuccess(createdNews.id);
      }

      // Resetar formulário
      setTitle('');
      setIntroText('');
      setConclusionText('');
      setFormat('detailed');
      setGroupByCourse(false);
      setStatus('rascunho');
      
      onClose();
    } catch (err: any) {
      console.error('Erro ao gerar notícia:', err);
      setError(err?.response?.data?.message || err?.message || 'Erro ao gerar notícia');
    } finally {
      setGenerating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FileText className="w-6 h-6 text-blue-600" />
            <h2 className="text-2xl font-bold text-gray-900">Gerar Notícia com Lista de Aprovados</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={generating}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center gap-2 text-blue-800">
              <CheckCircle className="w-5 h-5" />
              <span className="font-semibold">{applications.length} candidato(s) aprovado(s) selecionado(s)</span>
            </div>
          </div>

          {/* Título */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Título da Notícia *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Ex: Lista de Candidatos Aprovados - 2024"
              disabled={generating}
            />
          </div>

          {/* Formato */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Formato da Lista
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setFormat('simple')}
                disabled={generating}
                className={`p-4 border-2 rounded-lg text-left transition-all ${
                  format === 'simple'
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="font-semibold mb-1">Lista Simples</div>
                <div className="text-sm text-gray-600">Apenas nomes</div>
              </button>
              <button
                type="button"
                onClick={() => setFormat('detailed')}
                disabled={generating}
                className={`p-4 border-2 rounded-lg text-left transition-all ${
                  format === 'detailed'
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="font-semibold mb-1">Lista Detalhada</div>
                <div className="text-sm text-gray-600">Nome + Curso</div>
              </button>
              <button
                type="button"
                onClick={() => setFormat('complete')}
                disabled={generating}
                className={`p-4 border-2 rounded-lg text-left transition-all ${
                  format === 'complete'
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="font-semibold mb-1">Lista Completa</div>
                <div className="text-sm text-gray-600">Nome + Curso + Código</div>
              </button>
            </div>
          </div>

          {/* Opções */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={groupByCourse}
                onChange={(e) => setGroupByCourse(e.target.checked)}
                disabled={generating || format === 'simple'}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">Agrupar por curso</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={sortAlphabetically}
                onChange={(e) => setSortAlphabetically(e.target.checked)}
                disabled={generating}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">Ordenar alfabeticamente</span>
            </label>
          </div>

          {/* Texto Introdutório */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Texto Introdutório (opcional)
            </label>
            <textarea
              value={introText}
              onChange={(e) => setIntroText(e.target.value)}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-y"
              placeholder="Ex: É com grande satisfação que divulgamos a lista de candidatos aprovados no processo seletivo..."
              disabled={generating}
            />
          </div>

          {/* Texto de Conclusão */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Texto de Conclusão (opcional)
            </label>
            <textarea
              value={conclusionText}
              onChange={(e) => setConclusionText(e.target.value)}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-y"
              placeholder="Ex: Parabéns a todos os aprovados! As matrículas devem ser realizadas até..."
              disabled={generating}
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status Inicial
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as 'rascunho' | 'publicado')}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={generating}
            >
              <option value="rascunho">Rascunho (editar antes de publicar)</option>
              <option value="publicado">Publicar imediatamente</option>
            </select>
          </div>

          {/* Preview */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Eye className="w-5 h-5 text-gray-600" />
              <label className="block text-sm font-medium text-gray-700">
                Pré-visualização
              </label>
            </div>
            <div className="border border-gray-300 rounded-md p-4 bg-gray-50 max-h-64 overflow-y-auto">
              <div
                className="prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: preview || '<p class="text-gray-400">Nenhum conteúdo para pré-visualizar</p>' }}
              />
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              onClick={onClose}
              disabled={generating}
              className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleGenerate}
              disabled={generating || !title.trim() || applications.length === 0}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
            >
              {generating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Gerando...
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4" />
                  Gerar Notícia
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GenerateNewsFromApproved;

