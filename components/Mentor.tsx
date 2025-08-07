
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import useLocalStorage from '../hooks/useLocalStorage';
import { getMentorResponse } from '../services/geminiService';
import type { ChatMessage, UserProject } from '../types';
import { MessageSender } from '../types';
import { LOCAL_STORAGE_PROJECT_PREFIX } from '../constants';
import ChatMessageComponent from './ChatMessage';
import Spinner from './Spinner';

const Mentor: React.FC = () => {
  const { currentUser, logout } = useAuth();
  const projectKey = `${LOCAL_STORAGE_PROJECT_PREFIX}${currentUser?.username}`;
  
  const [project, setProject] = useLocalStorage<UserProject>(projectKey, {
    chatHistory: [],
  });

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [project.chatHistory]);

  const initializeChat = useCallback(async () => {
    if (project.chatHistory.length === 0 && !isLoading) {
      setIsLoading(true);
      const aiResponseText = await getMentorResponse([], "Hola");
      setProject(prev => ({
          ...prev,
          chatHistory: [{ sender: MessageSender.AI, text: aiResponseText }]
      }));
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    initializeChat();
     // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = { sender: MessageSender.USER, text: input };
    const newChatHistory = [...project.chatHistory, userMessage];
    
    setProject({ ...project, chatHistory: newChatHistory });
    setInput('');
    setIsLoading(true);

    const aiResponseText = await getMentorResponse(newChatHistory, input);
    const aiMessage: ChatMessage = { sender: MessageSender.AI, text: aiResponseText };
    
    setProject(prev => ({ ...prev, chatHistory: [...newChatHistory, aiMessage] }));
    setIsLoading(false);
  };
  
  return (
    <div className="flex flex-col h-screen bg-slate-900">
      <header className="flex justify-between items-center p-4 bg-slate-800/50 backdrop-blur-sm border-b border-slate-700 shadow-md">
        <div>
          <h1 className="text-xl font-bold text-amber-400">Mentor de Escritura</h1>
          <p className="text-sm text-slate-400">Bienvenido, {currentUser?.username}</p>
        </div>
        <button
          onClick={logout}
          className="px-4 py-2 text-sm font-medium rounded-md text-slate-900 bg-amber-400 hover:bg-amber-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-amber-500 transition-colors"
        >
          Cerrar Sesión
        </button>
      </header>

      <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
        <div className="max-w-3xl mx-auto space-y-6">
          {project.chatHistory.map((msg, index) => (
            <ChatMessageComponent key={index} message={msg} />
          ))}
          {isLoading && (
            <div className="flex justify-center py-4">
              <Spinner />
            </div>
          )}
          <div ref={chatEndRef} />
        </div>
      </main>

      <footer className="p-4 bg-slate-800/50 backdrop-blur-sm border-t border-slate-700">
        <form onSubmit={handleSend} className="max-w-3xl mx-auto">
          <div className="flex items-center bg-slate-800 rounded-lg p-2 border border-slate-700 focus-within:ring-2 focus-within:ring-amber-500">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if(e.key === 'Enter' && !e.shiftKey){
                  e.preventDefault();
                  handleSend(e);
                }
              }}
              placeholder="Escribe tu idea o respuesta aquí..."
              className="flex-1 bg-transparent text-slate-200 placeholder-slate-500 resize-none focus:outline-none p-2 max-h-40"
              rows={1}
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="ml-4 p-2 rounded-full bg-amber-500 text-slate-900 hover:bg-amber-600 disabled:bg-slate-600 disabled:cursor-not-allowed transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
              </svg>
            </button>
          </div>
        </form>
      </footer>
    </div>
  );
};

export default Mentor;
