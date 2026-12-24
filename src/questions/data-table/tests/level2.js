const names = () => screen.queryAllByRole('rowheader').map((cell) => cell.textContent);
const header = (name) => screen.getByRole('columnheader', { name });
const sortBy = (name) => user.click(within(header(name)).getByRole('button', { name }));

const ORIGINAL = ['Dmitri Volkov', 'Imani Brooks', 'Amara Okafor', 'Leo Martins'];

test('every column header starts unsorted', async () => {
  render();
  for (const name of ['Name', 'Team', 'City', 'Salary']) {
    expect(header(name).getAttribute('aria-sort'), `aria-sort on "${name}"`).toBe('none');
  }
});

test('clicking "Name" sorts A to Z', async () => {
  render();
  await sortBy('Name');
  expect(names()).toEqual([
    'Amara Okafor', 'Ben Castillo', 'Chloe Nakamura', 'Dmitri Volkov', 'Elena Rossi', 'Farid Haddad',
    'Greta Lindqvist', 'Hiro Tanaka', 'Imani Brooks', 'Jonas Weber', 'Keira Novak', 'Leo Martins',
  ]);
  expect(header('Name').getAttribute('aria-sort')).toBe('ascending');
});

test('clicking again sorts Z to A, and a third click restores the original order', async () => {
  render();
  await sortBy('Name');
  await sortBy('Name');
  expect(names().slice(0, 3)).toEqual(['Leo Martins', 'Keira Novak', 'Jonas Weber']);
  expect(header('Name').getAttribute('aria-sort')).toBe('descending');
  await sortBy('Name');
  expect(names().slice(0, 4), 'third click: back to the order of the data').toEqual(ORIGINAL);
  expect(header('Name').getAttribute('aria-sort')).toBe('none');
});

test('"Salary" sorts as numbers', async () => {
  render();
  await sortBy('Salary');
  expect(names().slice(0, 3), '$99,000 is the lowest salary').toEqual(['Leo Martins', 'Hiro Tanaka', 'Elena Rossi']);
  await sortBy('Salary');
  expect(names().slice(0, 2)).toEqual(['Farid Haddad', 'Greta Lindqvist']);
});

test('rows with the same value keep their original relative order', async () => {
  render();
  await sortBy('Team');
  expect(names().slice(0, 5), 'Data, then Infrastructure, each in data order').toEqual([
    'Keira Novak', 'Hiro Tanaka', 'Chloe Nakamura', 'Elena Rossi', 'Jonas Weber',
  ]);
});

test('sorting another column starts ascending and clears the previous one', async () => {
  render();
  await sortBy('Name');
  await sortBy('Name');
  await sortBy('City');
  expect(header('City').getAttribute('aria-sort')).toBe('ascending');
  expect(header('Name').getAttribute('aria-sort'), 'only one column is sorted at a time').toBe('none');
  expect(names()[0]).toBe('Keira Novak');
});
