import React, { useState } from 'react';

export default function PasswordInput(props) {
  const [visible, setVisible] = useState(false);

  return (
    <span className="pwbox">
      <input
        type={visible ? 'text' : 'password'}
        value={props.value}
        onChange={props.onChange}
        required
      />
      <button type="button" className="pwshow" onClick={function () { setVisible(!visible); }}>
        {visible ? 'Hide' : 'Show'}
      </button>
    </span>
  );
}
