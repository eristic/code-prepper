const input = () => screen.getByLabelText('Add skill');
const options = () => screen.queryAllByRole('option').map((o) => o.textContent);
const active = () =>
  screen.queryAllByRole('option').filter((o) => o.getAttribute('aria-selected') === 'true').map((o) => o.textContent);
const selected = () =>
  within(screen.getByRole('list', { name: 'Selected skills' })).queryAllByRole('listitem');

test('no suggestion is active until an arrow key is pressed', async () => {
  render();
  await user.type(input(), 're');
  expect(options()).toEqual(['React', 'Redux', 'PostgreSQL']);
  expect(active(), 'nothing should have aria-selected="true" yet').toEqual([]);
});

test('ArrowDown moves the active suggestion down and wraps', async () => {
  render();
  await user.type(input(), 're');
  await user.keyboard('{ArrowDown}');
  expect(active()).toEqual(['React']);
  await user.keyboard('{ArrowDown}{ArrowDown}');
  expect(active()).toEqual(['PostgreSQL']);
  await user.keyboard('{ArrowDown}');
  expect(active(), 'past the last suggestion it wraps to the first').toEqual(['React']);
});

test('ArrowUp moves up and wraps to the last suggestion', async () => {
  render();
  await user.type(input(), 're');
  await user.keyboard('{ArrowUp}');
  expect(active(), 'ArrowUp with nothing active goes to the last one').toEqual(['PostgreSQL']);
  await user.keyboard('{ArrowUp}');
  expect(active()).toEqual(['Redux']);
});

test('Enter selects the active suggestion', async () => {
  render();
  await user.type(input(), 're');
  await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
  expect(selected()).toHaveLength(1);
  expect(selected()[0]).toHaveTextContent('Redux');
  expect(input()).toHaveValue('');
});

test('Enter does nothing when no suggestion is active', async () => {
  render();
  await user.type(input(), 're');
  await user.keyboard('{Enter}');
  expect(selected()).toHaveLength(0);
  expect(input(), 'the typed text stays').toHaveValue('re');
});

test('Escape clears the input and closes the suggestions', async () => {
  render();
  await user.type(input(), 're');
  await user.keyboard('{ArrowDown}{Escape}');
  expect(input()).toHaveValue('');
  expect(screen.queryByRole('listbox')).toBeNull();
});

test('typing more resets the active suggestion', async () => {
  render();
  await user.type(input(), 're');
  await user.keyboard('{ArrowDown}{ArrowDown}');
  expect(active()).toEqual(['Redux']);
  await user.keyboard('a');
  expect(options()).toEqual(['React']);
  expect(active(), 'the list changed, so nothing is active').toEqual([]);
});
