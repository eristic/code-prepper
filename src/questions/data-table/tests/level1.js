const names = () => screen.queryAllByRole('rowheader').map((cell) => cell.textContent);
const rowOf = (name) => screen.getByRole('rowheader', { name }).closest('tr');

test('renders a table with the four column headers', async () => {
  render();
  expect(screen.getByRole('table')).toBeInTheDocument();
  for (const name of ['Name', 'Team', 'City', 'Salary']) {
    expect(screen.getByRole('columnheader', { name }), `a column header named "${name}"`).toBeInTheDocument();
  }
});

test('shows one row per person', async () => {
  render();
  expect(names(), 'each name cell should be a <th scope="row">').toHaveLength(12);
});

test('keeps the order of the data', async () => {
  render();
  expect(names().slice(0, 4)).toEqual(['Dmitri Volkov', 'Imani Brooks', 'Amara Okafor', 'Leo Martins']);
  expect(names()[11]).toBe('Greta Lindqvist');
});

test('each row shows the team and city', async () => {
  render();
  expect(within(rowOf('Amara Okafor')).getByText('Platform')).toBeInTheDocument();
  expect(within(rowOf('Amara Okafor')).getByText('London')).toBeInTheDocument();
  expect(within(rowOf('Hiro Tanaka')).getByText('Data')).toBeInTheDocument();
  expect(within(rowOf('Hiro Tanaka')).getByText('Lisbon')).toBeInTheDocument();
});

test('formats salaries as dollars with thousands separators', async () => {
  render();
  expect(within(rowOf('Amara Okafor')).getByText('$128,000')).toBeInTheDocument();
  expect(within(rowOf('Leo Martins')).getByText('$99,000')).toBeInTheDocument();
});

test('shows how many people are listed', async () => {
  render();
  expect(screen.getByTestId('summary')).toHaveTextContent('12 people');
});
