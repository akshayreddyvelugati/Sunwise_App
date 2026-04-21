import { registerRootComponent } from 'expo';
import AppWrapper from './AppWrapper';

// Register the wrapper component instead of App directly
registerRootComponent(AppWrapper); 