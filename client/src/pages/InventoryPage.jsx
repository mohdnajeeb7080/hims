import React from 'react';
import DataPage from '../DataPage.jsx';

export default function InventoryPage(props) {
  const fields = [
    { name: 'item', label: 'Item', required: true },
    { name: 'quantity', label: 'Quantity', type: 'number' },
    { name: 'unit', label: 'Unit' },
    { name: 'min_level', label: 'Minimum Level', type: 'number' },
  ];

  return (
    <DataPage
      resource="inventory"
      addText="Add Item"
      fields={fields}
      user={props.user}
      canEdit={props.canEdit}
      menuTitle={props.menuTitle}
    />
  );
}
