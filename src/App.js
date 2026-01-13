import { useEffect, useRef, useState } from 'react';
import './App.css';
import axios from 'axios';

function App() {
  const [question, setQuestion] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const dotsIntervalRef = useRef(null);
  const typingIntervalRef = useRef(null);
  const utteranceRef = useRef(null);

  const startThinkingAnimation = () => {
    let dots = 0;
    setResponse('Thinking');

    dotsIntervalRef.current = setInterval(() => {
      dots = (dots + 1) % 4;
      setResponse('Thinking' + '.'.repeat(dots));
    }, 500);
  };

  const stopThinkingAnimation = () => {
    clearInterval(dotsIntervalRef.current);
  };

  const typeResponse = (fullText) => {
    const words = fullText.split(' ');
    let index = 0;
    setResponse('');

    typingIntervalRef.current = setInterval(() => {
      setResponse((prev) => prev + words[index] + ' ');
      index++;

      if (index >= words.length) {
        clearInterval(typingIntervalRef.current);
      }
    }, 40);
  };

  const submitHandler = (e)=>{
    e.preventDefault();
    if (!question.trim()) return;

    window.speechSynthesis.cancel();
    setSpeaking(false);

    setLoading(true);
    startThinkingAnimation();
    
    axios.post('https://gemini-app-teal-eight.vercel.app/getResponse',{
      question:question
    })
    .then(res=>{
      stopThinkingAnimation();
      typeResponse(res.data.response || '');
      setQuestion('');
    })
    .catch(err=>{
      console.log(err)
      stopThinkingAnimation();
      setResponse('Something went wrong');
    })
    .finally(() => {
      setLoading(false);
    });
  }

  const speakHandler = () => {
    if (!response) return;

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(response);
    utteranceRef.current = utterance;

    utterance.onend = () => {
      setSpeaking(false);
    };

    utterance.onerror = () => {
      setSpeaking(false);
    };

    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    return () => {
      clearInterval(dotsIntervalRef.current);
      clearInterval(typingIntervalRef.current);
      window.speechSynthesis.cancel();
    };
  }, []);


  return (
    <div className="App">
      <div className="box">
        <div className="profile-pic">
          <img className='pic' src={ require('../src/assets/photo.jpeg') } alt="profile pic" />
        </div>
        
        <p className='label'>Vansh</p>
        <textarea value={question} onChange={(e)=>{setQuestion(e.target.value)}}/>
        <button onClick={submitHandler} disabled={loading}>{loading ? 'Sending...' : 'Send'}</button>

      </div>

      <div className="box">
        <div className="profile-pic">
          <img className='pic' src={ require('../src/assets/gemini ai.png') } alt="profile pic" />
        </div>

        <p className="label">Gemini</p>
        <textarea value={response} readOnly/>
        <button onClick={speakHandler} disabled={loading || !response}>{speaking ? 'Stop' : 'Speak'}</button>
      </div>
    </div>
  );
}

export default App;
