const names = () => screen.queryAllByRole('rowheader').map((cell) => cell.textContent);
const filter = () => screen.getByLabelText('Filter');
const team = () => screen.getByLabelText('Team');
const summary = () => screen.getByTestId('summary');

test('the text filter matches names, ignoring case', async () => {
  render();
  await user.type(filter(), 'NAKA');
  expect(names()).toEqual(['Chloe Nakamura', 'Hiro Tanaka']);
});

test('the text filter also matches team and city', async () => {
  render();
  await user.type(filter(), 'lon');
  expect(names(), 'people in London').toEqual(['Imani Brooks', 'Amara Okafor', 'Greta Lindqvist']);
  await user.clear(filter());
  await user.type(filter(), 'research');
  expect(names(), 'people on the Research team').toEqual(['Farid Haddad', 'Greta Lindqvist']);
});

test('the "Team" select lists every team and filters by it', async () => {
  render();
  const labels = within(team()).getAllByRole('option').map((o) => o.textContent);
  expect(labels).toEqual(['All teams', 'Data', 'Infrastructure', 'Platform', 'Research', 'Web']);
  await user.selectOptions(team(), 'Infrastructure');
  expect(names()).toEqual(['Chloe Nakamura', 'Elena Rossi', 'Jonas Weber']);
  await user.selectOptions(team(), 'All teams');
  expect(names()).toHaveLength(12);
});

test('both filters apply together and the summary counts the matches', async () => {
  render();
  await user.selectOptions(team(), 'Infrastructure');
  expect(summary()).toHaveTextContent('3 people');
  await user.type(filter(), 'bos');
  expect(names()).toEqual(['Jonas Weber']);
  expect(summary(), 'singular for one match').toHaveTextContent('1 person');
});

test('shows "No results" when nothing matches', async () => {
  render();
  await user.type(filter(), 'zzz');
  expect(names()).toHaveLength(0);
  expect(screen.getByText('No results')).toBeInTheDocument();
  expect(summary()).toHaveTextContent('0 people');
});

test('"Clear filters" resets both filters', async () => {
  render();
  await user.type(filter(), 'lon');
  await user.selectOptions(team(), 'Web');
  expect(names()).toEqual(['Imani Brooks']);
  await user.click(screen.getByRole('button', { name: 'Clear filters' }));
  expect(filter()).toHaveValue('');
  expect(team()).toHaveValue('');
  expect(names()).toHaveLength(12);
  expect(screen.queryByText('No results')).toBeNull();
});

test('sorting works on the filtered rows', async () => {
  render();
  await user.type(filter(), 'boston');
  await user.click(within(screen.getByRole('columnheader', { name: 'Salary' })).getByRole('button', { name: 'Salary' }));
  expect(names()).toEqual(['Jonas Weber', 'Dmitri Volkov', 'Farid Haddad']);
});
