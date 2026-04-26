import React, { useState } from 'react';
import api from '../services/api';

const QAPage = () => {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState('');
  const [sessionId, setSessionId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    const text = question.trim();
    if (!text) return;
    setLoading(true);
    setError('');
    setQuestion('');
    setMessages((items) => [...items, { role: 'user', content: text }]);
    try {
      const data = await api.qa.ask({ question: text, session_id: sessionId || undefined });
      setSessionId(data.session_id);
      setMessages((items) => [...items, { role: 'assistant', content: data.answer }]);
    } catch (err) {
      setError(err.message || '智能问答请求失败。');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">智能问答</h2>
        <p className="mt-2 text-gray-600">围绕简历、面试、薪资和求职策略获取即时建议。</p>
      </div>

      {error && <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="min-h-96 rounded-lg border border-gray-200 bg-white p-5">
        <div className="space-y-4">
          {messages.map((message, index) => (
            <div key={`${message.role}-${index}`} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-2xl rounded-lg px-4 py-3 text-sm leading-6 ${message.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-800'}`}>
                {message.content}
              </div>
            </div>
          ))}
          {messages.length === 0 && <p className="text-sm text-gray-500">可以询问“如何优化简历？”、“面试怎么准备？”等问题。</p>}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3 md:flex-row">
        <input
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm"
          placeholder="输入你的问题"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:bg-gray-300"
        >
          {loading ? '发送中...' : '发送'}
        </button>
      </form>
    </div>
  );
};

export default QAPage;
