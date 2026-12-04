import { createApp } from "./app.js";
import { config } from "./config.js";
import { createContainer } from "./container.js";

const container = createContainer(config);
const app = createApp(config, container);

app.listen(config.port, () => {
	console.log(`http://localhost:${config.port}`);
});
