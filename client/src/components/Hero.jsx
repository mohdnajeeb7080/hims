import React from 'react';

export default function Hero(props) {
  return (
    <div className="hero">
      <div>
        <h2>{props.title}</h2>
        <p>{props.text}</p>
      </div>
      <div className="herodate">{new Date().toDateString()}</div>
    </div>
  );
}
