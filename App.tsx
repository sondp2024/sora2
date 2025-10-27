import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { InputForm } from './components/InputForm';
import { JsonViewer } from './components/JsonViewer';
import { SceneSuggestionModal } from './components/SceneSuggestionModal';
import { TermsOfServiceModal } from './components/TermsOfServiceModal';
import { SparklesIcon } from './components/icons/SparklesIcon';
import { CopyIcon } from './components/icons/CopyIcon';
import { ShieldCheckIcon } from './components/icons/ShieldCheckIcon';
import { InformationCircleIcon } from './components/icons/InformationCircleIcon';
import { INITIAL_FORM_DATA, createNewShot } from './constants';
import { generateVideoPrompt, suggestStoryboard } from './services/geminiService';
import type { SoraPrompt, Shot, SceneSuggestion } from './types';

function App() {
  const [formData, setFormData] = useState<SoraPrompt>(INITIAL_FORM_DATA);
  const [generatedJson, setGeneratedJson] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<SceneSuggestion[]>([]);
  const [showSuggestionsModal, setShowSuggestionsModal] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(true);
  const [termsAccepted, setTermsAccepted] = useState(false);


  const handleFormChange = useCallback((newData: SoraPrompt) => {
    setFormData(newData);
  }, []);

  const handleGeneratePrompt = async () => {
    if (!termsAccepted) {
      setShowTermsModal(true);
      return;
    }
    setError(null);
    setIsLoading(true);
    setGeneratedJson('');
    try {
      const result = await generateVideoPrompt(formData);
      setGeneratedJson(result);
    } catch (err) {
      setError(err instanceof Error ? `Lỗi khi gọi API Gemini:\n${err.message}` : 'Đã xảy ra lỗi không xác định.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestStoryboard = async () => {
    setError(null);
    setIsSuggesting(true);
    try {
        const scenes = await suggestStoryboard(formData);
        setSuggestions(scenes);
        setShowSuggestionsModal(true);
    } catch (err) {
        setError(err instanceof Error ? err.message : 'Đã xảy ra lỗi không xác định khi gợi ý cảnh.');
    } finally {
        setIsSuggesting(false);
    }
  };

  const handleApplySuggestions = (selectedScenes: SceneSuggestion[]) => {
      const newShots: Shot[] = selectedScenes.map(suggestion => {
          const newShot = createNewShot();
          newShot.prompt.prose_scene = suggestion.prose_scene;
          newShot.prompt.cinematography.camera_shot = suggestion.camera_shot;
          newShot.prompt.cinematography.motion = suggestion.motion;
          return newShot;
      });
      setFormData(prev => ({ ...prev, shots: newShots.length > 0 ? newShots : [createNewShot()] }));
      setShowSuggestionsModal(false);
  };
  
  const handleCopyToClipboard = () => {
    if (generatedJson) {
      navigator.clipboard.writeText(generatedJson).then(() => {
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
      }, (err) => {
        console.error('Không thể sao chép văn bản: ', err);
      });
    }
  };

  const handleAcceptTerms = () => {
    setTermsAccepted(true);
    setShowTermsModal(false);
  };

  return (
    <div className="bg-gray-900 text-white min-h-screen font-sans">
      {showTermsModal && <TermsOfServiceModal onAccept={handleAcceptTerms} onClose={() => setShowTermsModal(false)} />}
      {showSuggestionsModal && <SceneSuggestionModal suggestions={suggestions} onApply={handleApplySuggestions} onClose={() => setShowSuggestionsModal(false)} />}

      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <InputForm 
              formData={formData} 
              onFormChange={handleFormChange}
              onSuggestStoryboard={handleSuggestStoryboard}
              isSuggesting={isSuggesting}
            />
          </div>

          <div className="space-y-6">
             <div className="bg-gray-800 p-6 rounded-lg shadow-lg sticky top-24">
               <h2 className="text-xl font-bold mb-4 border-b border-gray-700 pb-2 text-purple-300">Tạo Prompt</h2>
               <p className="text-gray-400 text-sm mb-4">
                 Sau khi bạn đã cấu hình dự án và các cảnh quay, hãy nhấp vào nút bên dưới để tạo prompt JSON cuối cùng cho Sora-2-Plus.
               </p>
                <button
                    onClick={handleGeneratePrompt}
                    disabled={isLoading || !termsAccepted}
                    className="w-full flex items-center justify-center gap-3 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-md transition-all text-lg"
                >
                    {isLoading ? (
                         <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                           <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                           <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                         </svg>
                    ) : (
                        <SparklesIcon />
                    )}
                    <span>{isLoading ? 'Đang tạo...' : 'Tạo Prompt Sora-2-Plus'}</span>
                </button>
                {!termsAccepted && (
                  <div 
                    onClick={() => setShowTermsModal(true)} 
                    className="mt-3 flex items-center justify-center gap-2 text-xs text-yellow-400 cursor-pointer hover:text-yellow-300"
                  >
                    <ShieldCheckIcon className="h-4 w-4" />
                    Bạn phải chấp nhận điều khoản dịch vụ để tạo prompt.
                  </div>
                )}
             </div>
             
              {error && <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-md shadow-lg whitespace-pre-wrap">{error}</div>}

              {generatedJson && (
                <>
                  <div className="bg-blue-900/50 border border-blue-700 text-blue-200 px-4 py-4 rounded-lg shadow-lg flex gap-4">
                      <div className="flex-shrink-0 pt-1">
                          <InformationCircleIcon className="h-6 w-6 text-blue-400" />
                      </div>
                      <div>
                          <h3 className="font-bold text-blue-300">Hướng dẫn Quan trọng</h3>
                          <p className="text-sm font-bold text-yellow-300 mt-2">
                              Vui lòng làm theo quy trình sau:
                          </p>
                          <ol className="list-decimal list-inside text-sm mt-1 space-y-3">
                              <li>
                                  <strong>Sao chép & Dán JSON:</strong><br/>
                                  Sao chép mã JSON bên dưới và dán vào Sora-2-Plus. JSON này chứa một "Bảng Mô tả Nhân vật" (`face_reconstruction`) chi tiết do AI tạo ra để đảm bảo tính nhất quán cho nhân vật của bạn.
                              </li>
                              <li>
                                  <strong>Tải lên Ảnh Sản phẩm (Nếu có):</strong><br/>
                                  <span className="text-red-300 font-semibold">QUAN TRỌNG:</span> Do chính sách của Sora không cho phép sử dụng ảnh người thật, bạn <strong>KHÔNG TẢI LÊN LẠI ẢNH NHÂN VẬT</strong>.
                                  {formData.product_input?.upload?.filename ? (
                                      <>
                                          <br/><span>Tuy nhiên, bạn cần sử dụng nút tải lên của Sora để tải lên lại tệp ảnh sản phẩm:</span>
                                          <ul className="list-disc list-inside pl-5 text-xs mt-2 text-gray-300">
                                              <li>Sản phẩm: <strong>{formData.product_input.upload.filename}</strong></li>
                                          </ul>
                                      </>
                                  ) : (
                                     <span className="text-xs text-gray-400"> (Không có ảnh sản phẩm để tải lên).</span>
                                  )}
                              </li>
                          </ol>
                      </div>
                  </div>

                  <div className="bg-gray-800 rounded-lg shadow-lg">
                      <div className="flex justify-between items-center p-4 border-b border-gray-700">
                          <h2 className="text-xl font-bold text-purple-300">Kết quả JSON</h2>
                          <button 
                              onClick={handleCopyToClipboard} 
                              className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-3 rounded-md transition-colors text-sm"
                          >
                              <CopyIcon /> {copySuccess ? 'Đã sao chép!' : 'Sao chép'}
                          </button>
                      </div>
                      <div className="p-4">
                          <JsonViewer jsonString={generatedJson} />
                      </div>
                  </div>
                </>
              )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;