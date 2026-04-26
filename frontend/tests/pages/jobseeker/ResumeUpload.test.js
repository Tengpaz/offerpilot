import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ResumeUpload from '../../src/pages/jobseeker/ResumeUpload';
import { AuthProvider } from '../../src/contexts/AuthContext';
import * as api from '../../src/services/api';

jest.mock('../../src/services/api');

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

describe('ResumeUpload Page', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const renderWithProviders = (component) => {
    return render(
      <MemoryRouter>
        <AuthProvider>
          {component}
        </AuthProvider>
      </MemoryRouter>
    );
  };

  test('renders upload form with file input and upload button', () => {
    renderWithProviders(<ResumeUpload />);
    expect(screen.getByLabelText(/choose file/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /upload resume/i })).toBeInTheDocument();
    expect(screen.getByText(/supported formats: pdf, docx/i)).toBeInTheDocument();
  });

  test('validates file type and size', async () => {
    renderWithProviders(<ResumeUpload />);
    const fileInput = screen.getByLabelText(/choose file/i);
    const largeFile = new File(['content'], 'large.pdf', { type: 'application/pdf' });
    Object.defineProperty(largeFile, 'size', { value: 15 * 1024 * 1024 }); // 15MB
    fireEvent.change(fileInput, { target: { files: [largeFile] } });
    await waitFor(() => {
      expect(screen.getByText(/file size must be less than 10mb/i)).toBeInTheDocument();
    });

    const invalidFile = new File(['content'], 'invalid.txt', { type: 'text/plain' });
    fireEvent.change(fileInput, { target: { files: [invalidFile] } });
    await waitFor(() => {
      expect(screen.getByText(/only pdf and docx files are allowed/i)).toBeInTheDocument();
    });
  });

  test('uploads valid file and shows parsing result', async () => {
    const mockUploadResponse = {
      id: 1,
      file_name: 'resume.pdf',
      parsed_data: { education: ['Bachelor in CS'], skills: ['JavaScript', 'React'] },
    };
    api.uploadResume.mockResolvedValue(mockUploadResponse);
    renderWithProviders(<ResumeUpload />);
    const fileInput = screen.getByLabelText(/choose file/i);
    const validFile = new File(['content'], 'resume.pdf', { type: 'application/pdf' });
    Object.defineProperty(validFile, 'size', { value: 5 * 1024 * 1024 });
    fireEvent.change(fileInput, { target: { files: [validFile] } });
    fireEvent.click(screen.getByRole('button', { name: /upload resume/i }));
    await waitFor(() => {
      expect(api.uploadResume).toHaveBeenCalledWith(validFile);
      expect(screen.getByText(/upload successful/i)).toBeInTheDocument();
      expect(screen.getByText(/education/i)).toBeInTheDocument();
      expect(screen.getByText(/skills/i)).toBeInTheDocument();
    });
  });

  test('shows error when upload fails', async () => {
    api.uploadResume.mockRejectedValue(new Error('Upload failed'));
    renderWithProviders(<ResumeUpload />);
    const fileInput = screen.getByLabelText(/choose file/i);
    const validFile = new File(['content'], 'resume.pdf', { type: 'application/pdf' });
    fireEvent.change(fileInput, { target: { files: [validFile] } });
    fireEvent.click(screen.getByRole('button', { name: /upload resume/i }));
    await waitFor(() => {
      expect(screen.getByText(/upload failed/i)).toBeInTheDocument();
    });
  });

  test('allows editing parsed fields and saving', async () => {
    const mockUploadResponse = {
      id: 1,
      file_name: 'resume.pdf',
      parsed_data: { education: ['Bachelor in CS'], skills: ['JavaScript'] },
    };
    api.uploadResume.mockResolvedValue(mockUploadResponse);
    api.updateResume.mockResolvedValue({ ...mockUploadResponse, skills: ['JavaScript', 'TypeScript'] });
    renderWithProviders(<ResumeUpload />);
    const fileInput = screen.getByLabelText(/choose file/i);
    const validFile = new File(['content'], 'resume.pdf', { type: 'application/pdf' });
    fireEvent.change(fileInput, { target: { files: [validFile] } });
    fireEvent.click(screen.getByRole('button', { name: /upload resume/i }));
    await waitFor(() => {
      expect(screen.getByText(/skills/i)).toBeInTheDocument();
    });
    const editButton = screen.getByRole('button', { name: /edit/i });
    fireEvent.click(editButton);
    const skillInput = screen.getByDisplayValue('JavaScript');
    fireEvent.change(skillInput, { target: { value: 'JavaScript, TypeScript' } });
    fireEvent.click(screen.getByRole('button', { name: /save changes/i }));
    await waitFor(() => {
      expect(api.updateResume).toHaveBeenCalledWith(1, { skills: ['JavaScript', 'TypeScript'] });
      expect(screen.getByText(/changes saved/i)).toBeInTheDocument();
    });
  });
});
