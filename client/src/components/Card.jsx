import React from 'react';

export default function Card(props) {
  return (
    <div className={'card ' + (props.color || '')}>
      <div className="cl">{props.label}</div>
      <div className="cv">{props.value}</div>
      {props.note && <div className="cn">{props.note}</div>}
    </div>
  );
}
