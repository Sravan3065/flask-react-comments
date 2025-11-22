import React from 'react';
import { createRoot } from 'react-dom/client';
import CommentsPanel from './CommentsPanel';

const root = createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <CommentsPanel taskId={1} apiRoot={'http://localhost:5000'} />
  </React.StrictMode>
);
