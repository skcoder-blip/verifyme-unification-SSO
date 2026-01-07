import { Meta, StoryObj } from '@storybook/react';
import Filter from './Filter';

const meta: Meta<typeof Filter> = {
  title: 'Components/Radio',
  component: Filter,
  argTypes: {
    label: { control: 'text' },
  },
};

export default meta;

type Story = StoryObj<typeof Filter>;

export const Default: Story = {
  args: {
    label: 'Input label',
  },
};
