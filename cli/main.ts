import open from 'open';
import '../.output';
import { server_options } from '../.output/adapter-bun';
open(`http://localhost:${server_options?.port || 3000}`);
