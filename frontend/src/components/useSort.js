import { useState } from 'react';

export default function useSort(initialKey = 'name') {
  const [sortBy, setSortBy] = useState(initialKey);
  const [order, setOrder] = useState('asc');

  const toggle = (key) => {
    if (key === sortBy) setOrder(order === 'asc' ? 'desc' : 'asc');
    else {
      setSortBy(key);
      setOrder('asc');
    }
  };

  return { sortBy, order, toggle };
}
