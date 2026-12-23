import React from 'react';
import DataPage from '../DataPage.jsx';

export default function MedicinesPage(props) {
  const fields = [
    { name: 'name', label: 'Medicine', required: true },
    { name: 'category', label: 'Category' },
    { name: 'stock', label: 'Stock', type: 'number' },
    { name: 'price', label: 'Price', type: 'number', money: true },
    { name: 'expiry', label: 'Expiry', type: 'date' },
  ];

  return (
    <DataPage
      resource="medicines"
      addText="Add Medicine"
      fields={fields}
      user={props.user}
      canEdit={props.canEdit}
      menuTitle={props.menuTitle}
    />
  );
}
