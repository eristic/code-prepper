const input = () => screen.getByLabelText('Add skill');
const options = () => screen.queryAllByRole('option').map((o) => o.textContent);
const option = (name) => screen.getAllByRole('option').find((o) => o.textContent === name);
const selected = () =>
  within(screen.getByRole('list', { name: 'Selected skills' })).queryAllByRole('listitem');

test('starts with an empty input and no suggestions', async () => {
  render();
  expect(input()).toHaveValue('');
  expect(screen.queryByRole('listbox'), 'no suggestion list until something is typed').toBeNull();
  expect(selected(), 'nothing is selected at the start').toHaveLength(0);
});

test('typing shows the skills that contain the text', async () => {
  render();
  await user.type(input(), 'java');
  expect(screen.getByRole('listbox', { name: 'Suggestions' })).toBeInTheDocument();
  expect(options()).toEqual(['JavaScript', 'Java']);
});

test('matching ignores case and looks anywhere in the name', async () => {
  render();
  await user.type(input(), 'SCRIPT');
  expect(options()).toEqual(['JavaScript', 'TypeScript']);
});

test('shows at most five suggestions, in the order of the list', async () => {
  render();
  await user.type(input(), 'a');
  expect(options()).toEqual(['JavaScript', 'React', 'Django', 'Flask', 'GraphQL']);
});

test('the list disappears when the input is cleared or nothing matches', async () => {
  render();
  await user.type(input(), 'py');
  expect(options()).toEqual(['Python']);
  await user.clear(input());
  expect(screen.queryByRole('listbox'), 'empty input').toBeNull();
  await user.type(input(), 'qqq');
  expect(screen.queryByRole('listbox'), 'no matches').toBeNull();
});

test('clicking a suggestion selects it and resets the input', async () => {
  render();
  await user.type(input(), 'rea');
  await user.click(option('React'));
  expect(selected()).toHaveLength(1);
  expect(selected()[0]).toHaveTextContent('React');
  expect(input(), 'the input is cleared after picking').toHaveValue('');
  expect(screen.queryByRole('listbox'), 'the suggestions close after picking').toBeNull();
});

test('selected skills are listed in the order they were picked', async () => {
  render();
  await user.type(input(), 'py');
  await user.click(option('Python'));
  await user.type(input(), 'go');
  await user.click(option('Go'));
  expect(selected().map((li) => li.textContent.includes('Python') ? 'Python' : li.textContent.includes('Go') ? 'Go' : '?')).toEqual(['Python', 'Go']);
});
