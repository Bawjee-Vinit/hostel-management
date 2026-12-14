import List from './List';

export default function Rooms() {
  return <List path="/rooms" fields={['number', 'capacity']} heads={['Room', 'Capacity', 'Occupied', 'Free beds']}
    row={r => [r.number, r.capacity, r.occupied, r.capacity - r.occupied]} />;
}
