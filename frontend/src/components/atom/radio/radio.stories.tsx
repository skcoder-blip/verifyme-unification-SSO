import { Meta, StoryObj } from '@storybook/react';
import Radio from './Radio';

const meta: Meta<typeof Radio> = {
  title: 'Components/Radio',
  component: Radio,
  argTypes: {
    label: { control: 'text' },
    checked: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
};

export default meta;

type Story = StoryObj<typeof Radio>;

export const Default: Story = {
  args: {
    label: 'Input label',
    checked: false,
  },
};

export const Checked: Story = {
  args: {
    label: 'Input label',
    checked: true,
  },
};

export const Disabled: Story = {
  args: {
    label: 'Disabled radio',
    checked: false,
    disabled: true,
  },
};

export const DisabledChecked: Story = {
  args: {
    label: 'Disabled checked radio',
    checked: true,
    disabled: true,
  },
};

export const AllVariants: Story = {
  render: (args) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <Radio {...args} label="Unchecked radio" checked={false} />
      <Radio {...args} label="Checked radio" checked={true} />
      <Radio {...args} label="Disabled radio" checked={false} disabled />
      <Radio {...args} label="Disabled checked radio" checked={true} disabled />
    </div>
  ),
};
