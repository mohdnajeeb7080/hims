import React from 'react';
import { badgeClass } from '../api.js';

export default function Status(props) {
  return <span className={badgeClass(props.value)}>{props.value}</span>;
}
