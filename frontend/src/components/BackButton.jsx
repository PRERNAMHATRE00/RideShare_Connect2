import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function BackButton() {
  const navigate = useNavigate();
  return (
    <button onClick={() => navigate(-1)}
      className="flex items-center gap-1 text-sm font-medium mb-4 hover:opacity-70 transition-opacity"
      style={{ color: '#1a237e' }}>
      <ArrowLeft size={18} /> Back
    </button>
  );
}
