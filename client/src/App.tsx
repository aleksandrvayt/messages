import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Welcome from './pages/Welcome';
import MessageForm from './pages/MessageForm';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Welcome />} />
      <Route path="/send" element={<MessageForm />} />
    </Routes>
  );
}
