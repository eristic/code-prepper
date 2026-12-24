const input = () => screen.getByLabelText('Add skill');
const options = () => screen.queryAllByRole('option').map((o) => o.textContent);
const option = (name) => screen.getAllByRole('option').find((o) => o.textContent === name);
const selected = () =>
  within(screen.getByRole('list', { name: 'Selected skills' })).queryAllByRole('listitem');

async function pick(typed, name) {
  await user.type(input(), typed);
  await user.click(option(name));
}

test('a selected skill is no longer suggested', async () => {
  render();
  await pick('rea', 'React');
  await user.type(input(), 're');
  expect(options(), 'React is already selected').toEqual(['Redux', 'PostgreSQL']);
});

test('each tag has a "Remove" button named after the skill', async () => {
  render();
  await pick('py', 'Python');
  await pick('rust', 'Rust');
  expect(screen.getByRole('button', { name: 'Remove Python' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Remove Rust' })).toBeInTheDocument();
});

test('"Remove" takes away only that tag', async () => {
  render();
  await pick('py', 'Python');
  await pick('rust', 'Rust');
  await user.click(screen.getByRole('button', { name: 'Remove Python' }));
  expect(selected()).toHaveLength(1);
  expect(selected()[0]).toHaveTextContent('Rust');
});

test('a removed skill can be suggested again', async () => {
  render();
  await pick('py', 'Python');
  await user.click(screen.getByRole('button', { name: 'Remove Python' }));
  await user.type(input(), 'py');
  expect(options()).toEqual(['Python']);
});

test('Backspace in an empty input removes the last tag', async () => {
  render();
  await pick('py', 'Python');
  await pick('rust', 'Rust');
  await user.click(input());
  await user.keyboard('{Backspace}');
  expect(selected()).toHaveLength(1);
  expect(selected()[0]).toHaveTextContent('Python');
});

test('Backspace while there is text only edits the text', async () => {
  render();
  await pick('py', 'Python');
  await user.type(input(), 'ru');
  await user.keyboard('{Backspace}');
  expect(input()).toHaveValue('r');
  expect(selected(), 'the tag must stay').toHaveLength(1);
});
