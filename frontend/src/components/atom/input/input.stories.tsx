import { Meta, StoryObj } from '@storybook/react';
import Input from './Input';

const meta: Meta<typeof Input> = {
  title: 'Components/Input',
  component: Input,
  argTypes: {
    inputVariant: {
      control: 'select',
      options: ['regular', 'search'],
    },
    label: { control: 'text' },
    placeholder: { control: 'text' },
    disabled: { control: 'boolean' },
    error: { control: 'boolean' },
    helperText: { control: 'text' },
  },
};

export default meta;

type Story = StoryObj<typeof Input>;

export const Default: Story = {
  args: {
    inputVariant: 'regular',
    placeholder: 'Placeholder',
  },
};

export const Focused: Story = {
  args: {
    inputVariant: 'regular',
    placeholder: 'Placeholder',
    focused: true,
  },
};

export const Filled: Story = {
  args: {
    inputVariant: 'regular',
    label: 'Label',
    placeholder: 'Placeholder',
    value: 'Value',
  },
};

export const Search: Story = {
  args: {
    inputVariant: 'search',
    label: 'Label',
    placeholder: 'Search users',
  },
};

export const AllStates: Story = {
  render: (args) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <Input
        {...args}
        inputVariant="regular"
        // label="Label"
        placeholder="Placeholder"
      />
      <Input
        {...args}
        inputVariant="regular"
        label="Label"
        placeholder="Placeholder"
        focused
      />
      <Input
        {...args}
        inputVariant="regular"
        label="Label"
        placeholder="Placeholder"
        value="Value"
      />
      <Input
        {...args}
        inputVariant="search"
        label="Label"
        placeholder="Search users"
      />
    </div>
  ),
};
