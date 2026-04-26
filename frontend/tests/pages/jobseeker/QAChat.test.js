import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AuthProvider } from '../../contexts/AuthContext';
import QAChat from './QAChat';
import { askQuestion } from '../../services/qaService';

// Mock the service
jest.mock('../../services/qaService', () => ({
  askQuestion: jest.fn(),
}));

// Mock the AuthContext
const mockUser = { id: 1, email: 'test@example.com', role: 'jobseeker' };
const MockAuthProvider = ({ children }) => (
  <AuthProvider value={{ user: mockUser }}>
    {children}
  </AuthProvider>
);

// Mock sessionStorage
const sessionStorageMock = (() => {
  let store = {};
  return {
    getItem: jest.fn(key => store[key] || null),
    setItem: jest.fn((key, value) => { store[key] = value; }),
    removeItem: jest.fn(key => { delete store[key]; }),
    clear: jest.fn(() => { store = {}; }),
  };
})();
Object.defineProperty(window, 'sessionStorage', { value: sessionStorageMock });

describe('QAChat Page', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    sessionStorageMock.clear();
  });

  test('renders empty chat initially', () => {
    render(
      <MockAuthProvider>
        <QAChat />
      </MockAuthProvider>
    );
    expect(screen.getByText(/no messages yet/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/type your question here/i)).toBeInTheDocument();
  });

  test('submits a question and displays answer', async () => {
    const mockAnswer = { answer: 'You should tailor your resume to the job description.' };
    askQuestion.mockResolvedValue(mockAnswer);

    render(
      <MockAuthProvider>
        <QAChat />
      </MockAuthProvider>
    );

    const input = screen.getByPlaceholderText(/type your question here/i);
    fireEvent.change(input, { target: { value: 'How to improve my resume?' } });
    fireEvent.click(screen.getByRole('button', { name: /send/i }));

    await waitFor(() => {
      expect(askQuestion).toHaveBeenCalledWith('How to improve my resume?');
      expect(screen.getByText(/you should tailor your resume/i)).toBeInTheDocument();
    });

    // Check that user message appears
    expect(screen.getByText(/you/i)).toBeInTheDocument(); // role label
    expect(screen.getByText(/how to improve my resume/i)).toBeInTheDocument();
  });

  test('shows error when API fails', async () => {
    askQuestion.mockRejectedValue(new Error('Network error'));

    render(
      <MockAuthProvider>
        <QAChat />
      </MockAuthProvider>
    );

    const input = screen.getByPlaceholderText(/type your question here/i);
    fireEvent.change(input, { target: { value: 'What is Python?' } });
    fireEvent.click(screen.getByRole('button', { name: /send/i }));

    await waitFor(() => {
      expect(screen.getByText(/failed to get answer/i)).toBeInTheDocument();
    });
  });

  test('clears conversation', async () => {
    const mockAnswer = { answer: 'Test answer' };
    askQuestion.mockResolvedValue(mockAnswer);

    render(
      <MockAuthProvider>
        <QAChat />
      </MockAuthProvider>
    );

    // Add a message
    const input = screen.getByPlaceholderText(/type your question here/i);
    fireEvent.change(input, { target: { value: 'Test question' } });
    fireEvent.click(screen.getByRole('button', { name: /send/i }));

    await waitFor(() => {
      expect(screen.queryByText(/no messages yet/i)).not.toBeInTheDocument();
    });

    // Clear
    fireEvent.click(screen.getByRole('button', { name: /clear chat/i }));

    expect(screen.getByText(/no messages yet/i)).toBeInTheDocument();
    expect(sessionStorageMock.removeItem).toHaveBeenCalledWith('qa_conversation');
  });

  test('loads conversation from sessionStorage', () => {
    const savedConv = JSON.stringify([
      { role: 'user', content: 'Hello' },
      { role: 'assistant', content: 'Hi there!' },
    ]);
    sessionStorageMock.getItem.mockReturnValue(savedConv);

    render(
      <MockAuthProvider>
        <QAChat />
      </MockAuthProvider>
    );

    expect(screen.getByText(/hello/i)).toBeInTheDocument();
    expect(screen.getByText(/hi there/i)).toBeInTheDocument();
  });
});