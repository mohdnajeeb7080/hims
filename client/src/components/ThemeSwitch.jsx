import React from 'react';

export default function ThemeSwitch(props) {
  return (
    <select
      className="themesel"
      value={props.theme}
      onChange={function (e) { props.setTheme(e.target.value); }}
    >
      <option value="white">White</option>
      <option value="mint">Soft green</option>
      <option value="dark">Dark</option>
      <option value="black">Black</option>
    </select>
  );
}
