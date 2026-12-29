import './bootstrap';

import Alpine from 'alpinejs';
import Konva from 'konva';

import themeToggle from './components/themeToggle';
import roleSwitcher from './components/roleSwitcher';
import loginPage from './components/loginPage';
import forgotPassword from './components/forgotPassword';
import resetPassword from './components/resetPassword';
import layer1Workspace from './components/layer1Workspace';
import layer2Tracker from './components/layer2Tracker';
import layer3Board from './components/layer3Board';
import cardDetailModal from './components/cardDetailModal';
import epCanvasEditor from './components/epCanvasEditor';

// Konva.js untuk editor slide EP — instance-nya disimpan di module scope
// komponen epCanvasEditor (JANGAN di state reaktif Alpine).
window.Konva = Konva;

Alpine.data('themeToggle', themeToggle);
Alpine.data('roleSwitcher', roleSwitcher);
Alpine.data('loginPage', loginPage);
Alpine.data('forgotPassword', forgotPassword);
Alpine.data('resetPassword', resetPassword);
Alpine.data('layer1Workspace', layer1Workspace);
Alpine.data('layer2Tracker', layer2Tracker);
Alpine.data('layer3Board', layer3Board);
Alpine.data('cardDetailModal', cardDetailModal);
Alpine.data('epCanvasEditor', epCanvasEditor);

window.Alpine = Alpine;

Alpine.start();
