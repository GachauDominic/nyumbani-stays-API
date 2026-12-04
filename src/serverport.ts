import app from "./server";

const port = Number(process.env.LOCAL_PORT) || 3000;
app.listen(port, "0.0.0.0", () => {
  console.log(`Server listening on port ${port}`);
});
