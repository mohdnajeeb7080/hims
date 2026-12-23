import React from 'react';

const WIDTH = 420;
const HEIGHT = 200;
const LEFT = 38;
const RIGHT = 12;
const TOP = 14;
const BOTTOM = 26;

function getTopValue(lists) {
  let biggest = 1;
  for (const list of lists) {
    for (const item of list) {
      if (item.value > biggest) biggest = item.value;
    }
  }
  return Math.ceil(biggest / 5) * 5;
}

function getY(value, top) {
  const drawingHeight = HEIGHT - TOP - BOTTOM;
  return TOP + drawingHeight * (1 - value / top);
}

function GuideLines(props) {
  const steps = [0, 0.5, 1];
  return (
    <g>
      {steps.map(function (step) {
        const y = getY(props.top * step, props.top);
        return (
          <g key={step}>
            <line x1={LEFT} x2={WIDTH - RIGHT} y1={y} y2={y} className="grid" />
            <text x={LEFT - 6} y={y + 4} textAnchor="end" className="axis">{Math.round(props.top * step)}</text>
          </g>
        );
      })}
    </g>
  );
}

export function BarChart(props) {
  const data = props.data;
  const top = getTopValue([data]);
  const slot = (WIDTH - LEFT - RIGHT) / data.length;

  return (
    <svg viewBox={'0 0 ' + WIDTH + ' ' + HEIGHT} className="chart">
      <GuideLines top={top} />
      {data.map(function (item, index) {
        const x = LEFT + index * slot + slot * 0.2;
        const y = getY(item.value, top);
        return (
          <g key={index}>
            <rect x={x} y={y} width={slot * 0.6} height={HEIGHT - BOTTOM - y} rx="2" className="bar" />
            <text x={x + slot * 0.3} y={HEIGHT - 8} textAnchor="middle" className="axis">{item.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function LineChart(props) {
  const data = props.data;
  const data2 = props.data2;
  const top = getTopValue([data, data2]);
  const gap = (WIDTH - LEFT - RIGHT) / (data.length - 1);

  function makePoints(list) {
    return list.map(function (item, index) { return (LEFT + index * gap) + ',' + getY(item.value, top); }).join(' ');
  }

  return (
    <div>
      <svg viewBox={'0 0 ' + WIDTH + ' ' + HEIGHT} className="chart">
        <GuideLines top={top} />
        <polyline points={makePoints(data)} className="line1" />
        <polyline points={makePoints(data2)} className="line2" />
        {data.map(function (item, index) {
          return (
            <g key={index}>
              <circle cx={LEFT + index * gap} cy={getY(item.value, top)} r="3" className="dot1" />
              <circle cx={LEFT + index * gap} cy={getY(data2[index].value, top)} r="3" className="dot2" />
              <text x={LEFT + index * gap} y={HEIGHT - 8} textAnchor="middle" className="axis">{item.label}</text>
            </g>
          );
        })}
      </svg>
      <div className="legend">
        <span><i className="sw sw1" /> {props.name1}</span>
        <span><i className="sw sw2" /> {props.name2}</span>
      </div>
    </div>
  );
}

export function StatusBars(props) {
  const status = props.status;
  const colors = { Outpatient: 'c-blue', Admitted: 'c-orange', Cured: 'c-green' };

  let total = 0;
  for (const name in status) total += status[name];
  if (total === 0) total = 1;

  return (
    <div>
      {Object.keys(status).map(function (name) {
        const percent = Math.round((status[name] / total) * 100);
        return (
          <div key={name} className="srow">
            <div className="slabel"><span>{name}</span><span>{status[name]} ({percent}%)</span></div>
            <div className="strack"><div className={'sfill ' + colors[name]} style={{ width: percent + '%' }} /></div>
          </div>
        );
      })}
    </div>
  );
}
