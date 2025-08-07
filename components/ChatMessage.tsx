import React from 'react';
import type { ChatMessage } from '../types';
import { MessageSender } from '../types';

interface ChatMessageProps {
  message: ChatMessage;
}

const formatAIResponse = (text: string) => {
  // Primero, maneja los estilos en línea, ya que son más simples.
  // **negrita**
  let html = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  // *negrita+cursiva* según la solicitud del usuario
  html = html.replace(/\*(.*?)\*/g, '<strong><em>$1</em></strong>');

  const lines = html.split('\n');
  const newLines = [];
  let listType: 'ul' | 'ol' | null = null;

  for (const line of lines) {
    // Terminar la lista si la línea actual no es un elemento de la lista
    const isListItem = /^\s*([-*]|\d+\.)\s/.test(line);
    if (listType && !isListItem) {
      newLines.push(`</${listType}>`);
      listType = null;
    }

    // Encabezados
    if (line.startsWith('#')) {
      const match = line.match(/^(#+)\s(.*)/);
      if (match) {
        const level = match[1].length;
        let className = 'text-lg font-bold my-2 font-serif';
        if (level === 1) className = 'text-2xl font-bold my-4 font-serif';
        if (level === 2) className = 'text-xl font-bold my-3 font-serif';
        newLines.push(`<h${level} class="${className}">${match[2]}</h${level}>`);
        continue;
      }
    }
    
    // Elementos de lista sin ordenar
    const ulMatch = line.match(/^\s*[-*]\s(.*)/);
    if (ulMatch) {
      if (listType !== 'ul') {
        if (listType === 'ol') newLines.push('</ol>');
        newLines.push('<ul class="list-disc list-outside space-y-1 pl-6 my-2">');
        listType = 'ul';
      }
      newLines.push(`<li>${ulMatch[1]}</li>`);
      continue;
    }

    // Elementos de lista ordenada
    const olMatch = line.match(/^\s*\d+\.\s(.*)/);
    if (olMatch) {
      if (listType !== 'ol') {
        if (listType === 'ul') newLines.push('</ul>');
        newLines.push('<ol class="list-decimal list-outside space-y-1 pl-6 my-2">');
        listType = 'ol';
      }
      newLines.push(`<li>${olMatch[1]}</li>`);
      continue;
    }
    
    // Párrafos
    if (line.trim() !== '') {
      newLines.push(`<p>${line}</p>`);
    } else {
       // Las líneas vacías se tratan como saltos de párrafo
       if (newLines.length > 0 && !newLines[newLines.length - 1].endsWith('<br />')) {
         newLines.push('<br />');
       }
    }
  }

  // Cierra cualquier lista que quede abierta al final
  if (listType) {
    newLines.push(`</${listType}>`);
  }

  // Une las líneas procesadas y envuélvelas para `dangerouslySetInnerHTML`
  return { __html: newLines.join('') };
}


const ChatMessageComponent: React.FC<ChatMessageProps> = ({ message }) => {
  const isAI = message.sender === MessageSender.AI;
  
  const wrapperClasses = `flex items-start gap-4 ${isAI ? '' : 'justify-end'}`;
  const bubbleClasses = `max-w-xl p-4 rounded-xl shadow-md ${
    isAI
      ? 'bg-slate-700 text-slate-200 rounded-tl-none'
      : 'bg-amber-600 text-white rounded-br-none'
  }`;
  
  const textContainerClasses = "leading-relaxed break-words space-y-2";

  const renderUserText = (text: string) => {
    return text.split('\n').map((line, index, array) => (
      <React.Fragment key={index}>
        {line}
        {index < array.length - 1 && <br />}
      </React.Fragment>
    ));
  };

  const Icon = isAI ? (
    <div className="flex-shrink-0 h-10 w-10 rounded-full bg-slate-600 flex items-center justify-center font-serif font-bold text-amber-400 text-lg shadow-inner">
      M
    </div>
  ) : (
    <div className="flex-shrink-0 h-10 w-10 rounded-full bg-indigo-500 flex items-center justify-center font-bold text-white shadow-inner">
      Tú
    </div>
  );

  return (
    <div className={wrapperClasses}>
      {isAI && Icon}
      <div className={bubbleClasses}>
        {isAI ? (
          <div
            className={textContainerClasses}
            dangerouslySetInnerHTML={formatAIResponse(message.text)}
          />
        ) : (
          <p className="whitespace-pre-wrap leading-relaxed">
            {renderUserText(message.text)}
          </p>
        )}
      </div>
      {!isAI && Icon}
    </div>
  );
};

export default ChatMessageComponent;
