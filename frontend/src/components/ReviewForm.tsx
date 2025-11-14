import React, { useState, useCallback, ChangeEvent } from 'react';
import { Star } from 'lucide-react';

interface ReviewFormProps {
  onSubmit: (rating: number, comment: string) => void;
  loading: boolean;
  onCancel: () => void;
}

const ReviewForm: React.FC<ReviewFormProps> = ({ onSubmit, loading, onCancel }) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');

  const handleSubmit = useCallback(() => {
    onSubmit(rating, comment);
  }, [rating, comment, onSubmit]);

  const handleCommentChange = useCallback((e: ChangeEvent<HTMLTextAreaElement>) => {
    setComment(e.target.value);
  }, []);

  return (
    <div className="mt-6 space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Your Rating
        </label>
        <div className="flex space-x-1">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              size={24}
              className={`cursor-pointer transition-colors duration-200 ${
                i < rating 
                  ? "text-yellow-400 fill-current"
                  : "text-gray-300"
              }`}
              onClick={() => setRating(i + 1)}
              role="button"
              aria-label={`Rate ${i + 1} stars`}
            />
          ))}
        </div>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Your Comment
        </label>
        <textarea
          value={comment}
          onChange={handleCommentChange}
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-700 text-sm transition-colors"
          rows={4}
          placeholder="Share your thoughts on the product..."
        />
      </div>
      
      <div className="flex space-x-3 pt-2">
        <button
          onClick={handleSubmit}
          disabled={rating === 0 || loading}
          className="flex-1 bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed font-medium text-sm"
        >
          {loading ? 'Submitting...' : 'Submit Review'}
        </button>
        <button
          onClick={onCancel}
          className="flex-1 bg-gray-100 text-gray-700 px-6 py-2.5 rounded-lg hover:bg-gray-200 transition-colors font-medium text-sm"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default ReviewForm;