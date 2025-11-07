import { useState, useRef, useEffect } from 'react';
import { Mic, Volume2, Send, Sparkles, StopCircle } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function StarChatPage({ user }) {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [sessionId] = useState(() => `session_${user.id}_${Date.now()}`);
  const messagesEndRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    loadChatHistory();
  }, []);

  const loadChatHistory = async () => {
    try {
      const response = await axios.get(`${API}/starchat/history/${user.id}/${sessionId}`);
      if (response.data.messages) {
        const formattedMessages = response.data.messages.map(msg => ({
          role: msg.role,
          content: msg.message
        }));
        setMessages(formattedMessages);
      }
    } catch (error) {
      console.error('Failed to load chat history:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = inputMessage.trim();
    setInputMessage('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const response = await axios.post(`${API}/starchat/chat`, {
        userId: user.id,
        sessionId: sessionId,
        message: userMessage
      });

      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: response.data.response }
      ]);
    } catch (error) {
      console.error('Failed to send message:', error);
      toast.error('Failed to send message. Please try again.');
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await transcribeAudio(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      toast.info('Recording started... Speak now');
    } catch (error) {
      console.error('Failed to start recording:', error);
      toast.error('Failed to access microphone');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      toast.info('Processing your speech...');
    }
  };

  const transcribeAudio = async (audioBlob) => {
    try {
      const formData = new FormData();
      formData.append('audio_file', audioBlob, 'recording.webm');

      const response = await axios.post(`${API}/starchat/transcribe`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.transcription) {
        setInputMessage(response.data.transcription);
        toast.success('Speech recognized!');
      }
    } catch (error) {
      console.error('Transcription failed:', error);
      toast.error('Failed to transcribe audio');
    }
  };

  const handleReadAloud = async (text) => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    try {
      // Use Web Speech API as fallback (free)
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 1;
      
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => {
        setIsSpeaking(false);
        toast.error('Failed to read aloud');
      };

      window.speechSynthesis.speak(utterance);
    } catch (error) {
      console.error('TTS failed:', error);
      toast.error('Failed to read aloud');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0e27] via-[#16213e] to-[#0f3460] p-4 md:p-8">
      {/* Header */}
      <div className="max-w-5xl mx-auto mb-6">
        <div className="bg-gradient-to-r from-[#6DCFF6]/20 to-[#A5D8FF]/20 backdrop-blur-sm rounded-3xl p-6 border border-white/10">
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-br from-[#6DCFF6] to-[#A5D8FF] p-4 rounded-2xl">
              <Sparkles className="text-white" size={32} />
            </div>
            <div>
              <h1 className="font-poppins font-bold text-3xl md:text-4xl text-white" data-testid="starchat-header">
                StarChat
              </h1>
              <p className="font-inter text-white/80">Your AI Astronomy & Astrophysics Expert</p>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Container */}
      <div className="max-w-5xl mx-auto">
        <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl overflow-hidden" style={{ height: 'calc(100vh - 280px)' }}>
          {/* Messages */}
          <div className="h-full overflow-y-auto p-6 space-y-6" data-testid="starchat-messages">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <div className="text-6xl mb-6 animate-pulse">🌌</div>
                <h2 className="font-poppins font-bold text-2xl text-white mb-3">
                  Welcome to StarChat!
                </h2>
                <p className="font-inter text-white/70 max-w-md">
                  Ask me anything about astronomy, astrophysics, space missions, celestial objects, or the mysteries of the cosmos!
                </p>
                <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
                  {[
                    '🌟 What are black holes?',
                    '🪐 Tell me about Saturn\'s rings',
                    '🚀 Recent space missions',
                    '🌠 How do stars form?'
                  ].map((suggestion, idx) => (
                    <button
                      key={idx}
                      onClick={() => setInputMessage(suggestion.split(' ').slice(1).join(' '))}
                      className="bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-xl p-4 text-white/90 font-inter text-sm transition-all duration-200 border border-white/10"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}
                  data-testid={`chat-message-${msg.role}`}
                >
                  <div
                    className={`max-w-3xl rounded-2xl p-4 ${
                      msg.role === 'user'
                        ? 'bg-gradient-to-br from-[#6DCFF6] to-[#A5D8FF] text-white'
                        : 'bg-white/10 backdrop-blur-sm text-white border border-white/10'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-1">
                        <p className="font-inter leading-relaxed whitespace-pre-wrap">
                          {msg.content}
                        </p>
                      </div>
                      {msg.role === 'assistant' && (
                        <button
                          onClick={() => handleReadAloud(msg.content)}
                          className="flex-shrink-0 hover:bg-white/10 rounded-lg p-2 transition-colors"
                          data-testid="read-aloud-button"
                          title="Read aloud"
                        >
                          {isSpeaking ? (
                            <StopCircle className="text-[#FFD166]" size={20} />
                          ) : (
                            <Volume2 className="text-white/70" size={20} />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
            {isLoading && (
              <div className="flex justify-start animate-fade-in">
                <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-[#6DCFF6] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-2 h-2 bg-[#A5D8FF] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-2 h-2 bg-[#6DCFF6] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                    <span className="font-inter text-sm text-white/70">StarChat is thinking...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="mt-4 bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl p-4">
          <div className="flex items-end gap-3">
            {/* Voice Input Button */}
            <button
              onClick={isRecording ? stopRecording : startRecording}
              data-testid="voice-input-button"
              className={`flex-shrink-0 p-3 rounded-xl transition-all duration-200 ${
                isRecording
                  ? 'bg-red-500 hover:bg-red-600 animate-pulse'
                  : 'bg-gradient-to-br from-[#F4976C] to-[#FFD166] hover:shadow-lg'
              }`}
              title={isRecording ? 'Stop recording' : 'Start voice input'}
            >
              {isRecording ? (
                <StopCircle className="text-white" size={24} />
              ) : (
                <Mic className="text-white" size={24} />
              )}
            </button>

            {/* Text Input */}
            <textarea
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask me anything about the cosmos..."
              data-testid="starchat-input"
              className="flex-1 bg-white/10 backdrop-blur-sm text-white placeholder-white/50 rounded-xl px-4 py-3 font-inter resize-none focus:outline-none focus:ring-2 focus:ring-[#6DCFF6]/50 border border-white/10"
              rows={2}
              disabled={isLoading}
            />

            {/* Send Button */}
            <button
              onClick={handleSendMessage}
              disabled={!inputMessage.trim() || isLoading}
              data-testid="send-message-button"
              className="flex-shrink-0 bg-gradient-to-br from-[#6DCFF6] to-[#A5D8FF] hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed p-3 rounded-xl transition-all duration-200"
              title="Send message"
            >
              <Send className="text-white" size={24} />
            </button>
          </div>
        </div>
      </div>

      {/* Animations */}
      <style>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
