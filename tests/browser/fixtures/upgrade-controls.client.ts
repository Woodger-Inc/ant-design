import '@woodger/antd/styles.css';
import { mount } from 'svelte';
import Fixture from './UpgradeControls.svelte';

const target = document.getElementById('root');
if (!target) throw new Error('Missing control fixture root');
mount(Fixture, { target });
