const names = () => screen.queryAllByRole('rowheader').map((cell) => cell.textContent);
const box = (name) => screen.getByRole('checkbox', { name: `Select ${name}` });
const all = () => screen.getByRole('checkbox', { name: 'Select all' });
const selection = () => screen.getByTestId('selection');
const deleteButton = () => screen.getByRole('button', { name: 'Delete selected' });

test('each row has a checkbox and nothing is selected at first', async () => {
  render();
  expect(screen.getAllByRole('checkbox', { name: /^Select / })).toHaveLength(13);
  expect(box('Amara Okafor').checked).toBe(false);
  expect(selection()).toHaveTextContent('0 selected');
  expect(selection()).toHaveTextContent('$0 total');
});

test('ticking rows updates the count and the salary total', async () => {
  render();
  await user.click(box('Amara Okafor'));
  await user.click(box('Ben Castillo'));
  expect(box('Amara Okafor').checked).toBe(true);
  expect(selection()).toHaveTextContent('2 selected');
  expect(selection(), '128,000 + 141,000').toHaveTextContent('$269,000 total');
  await user.click(box('Amara Okafor'));
  expect(selection()).toHaveTextContent('1 selected');
  expect(selection()).toHaveTextContent('$141,000 total');
});

test('"Select all" ticks every visible row and unticks them again', async () => {
  render();
  expect(all().checked).toBe(false);
  await user.click(all());
  expect(selection()).toHaveTextContent('12 selected');
  expect(all().checked, 'checked once every visible row is selected').toBe(true);
  await user.click(all());
  expect(selection()).toHaveTextContent('0 selected');
});

test('"Select all" only affects the rows the filter shows', async () => {
  render();
  await user.click(box('Leo Martins'));
  await user.type(screen.getByLabelText('Filter'), 'london');
  await user.click(all());
  expect(selection(), 'Leo plus the three people in London').toHaveTextContent('4 selected');
  expect(all().checked).toBe(true);
  await user.clear(screen.getByLabelText('Filter'));
  expect(selection(), 'the selection survives a filter change').toHaveTextContent('4 selected');
  expect(all().checked, 'not every visible row is selected now').toBe(false);
  expect(box('Greta Lindqvist').checked).toBe(true);
  expect(box('Ben Castillo').checked).toBe(false);
});

test('"Select all" is unchecked when no rows are visible', async () => {
  render();
  await user.type(screen.getByLabelText('Filter'), 'zzz');
  expect(all().checked).toBe(false);
});

test('"Delete selected" removes the ticked people', async () => {
  render();
  expect(deleteButton(), 'disabled while nothing is selected').toBeDisabled();
  await user.click(box('Amara Okafor'));
  await user.click(box('Leo Martins'));
  expect(deleteButton()).toBeEnabled();
  await user.click(deleteButton());
  expect(names()).toHaveLength(10);
  expect(screen.queryByRole('rowheader', { name: 'Amara Okafor' })).toBeNull();
  expect(screen.getByTestId('summary')).toHaveTextContent('10 people');
  expect(selection()).toHaveTextContent('0 selected');
  expect(deleteButton()).toBeDisabled();
});

test('deleting also removes selected people hidden by the filter', async () => {
  render();
  await user.click(box('Leo Martins'));
  await user.type(screen.getByLabelText('Filter'), 'london');
  await user.click(box('Imani Brooks'));
  await user.click(deleteButton());
  await user.clear(screen.getByLabelText('Filter'));
  expect(names()).toHaveLength(10);
  expect(screen.queryByRole('rowheader', { name: 'Leo Martins' }), 'Leo was selected but hidden').toBeNull();
});
