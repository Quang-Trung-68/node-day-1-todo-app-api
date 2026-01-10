const http = require("node:http");

let idTask = 2;
const db = {
  tasks: [
    {
      id: 1,
      title: "Nau com",
      isCompleted: false,
    },
    { id: 2, title: "Rua bat", isCompleted: true },
  ],
};

const allowOrigins = [
  "http://localhost:5173",
  "https://quang-trung-68.github.io",
];

const server = http.createServer((req, res) => {
  const reqOrigin = req.headers.origin;
  const validOrigin = allowOrigins.find((_origin) => _origin === reqOrigin);
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  };

  if (validOrigin)
    headers["Access-Control-Allow-Origin"] =
      process.env.CLIENT_URL || validOrigin;

  if (req.method === "OPTIONS") {
    res.writeHead(204, headers);
    res.end();
    return;
  }

  if (req.url.startsWith("/bypass-cors")) {
    const fullUrl = new URL(req.url, `http://${req.headers.host}`);
    const queryParams = fullUrl.searchParams;
    const url = queryParams.get("url");

    if (!url) {
      res.writeHead(400, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: "Missing url query param" }));
      return;
    }

    fetch(url)
      .then((res) => res.json())
      .then((result) => {
        res.writeHead(200, headers);
        res.end(JSON.stringify(result));
      })
      .catch((error) => {
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            message: "Fetch failed or internal server error.",
            error: error.message,
          })
        );
      });

    return;
  }

  // GET ALL
  if (req.method === "GET" && req.url === "/api/tasks") {
    res.writeHead(200, headers);
    res.end(JSON.stringify(db.tasks));
    return;
  }

  // CREATE ONE
  if (req.method === "POST" && req.url === "/api/tasks") {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk.toString();
    });

    req.on("end", () => {
      const payload = JSON.parse(body);
      const newTask = {
        id: ++idTask,
        title: payload.title,
        isCompleted: false,
      };
      db.tasks.push(newTask);

      res.writeHead(201, headers);
      res.end(
        JSON.stringify({
          data: newTask,
        })
      );
    });
    return;
  }

  // GET ONE
  if (req.method === "GET" && req.url.startsWith("/api/tasks/")) {
    const idFinding = +req.url.split("/").pop();
    const taskFindingIndex = db.tasks.findIndex(
      (task) => task.id === idFinding
    );

    if (taskFindingIndex !== -1) {
      res.writeHead(200, headers);
      res.end(
        JSON.stringify({
          data: db.tasks[taskFindingIndex],
        })
      );
    } else {
      res.writeHead(404, headers);
      res.end(
        JSON.stringify({
          data: {
            message: "Task is not found",
          },
        })
      );
    }
    return;
  }

  // UPDATE ONE
  if (req.method === "PUT" && req.url.startsWith("/api/tasks/")) {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk.toString();
    });

    req.on("end", () => {
      const payload = JSON.parse(body);
      const idEditing = +req.url.split("/").pop();
      const newTaskTitle = payload?.title;
      const newTaskIsCompleted = payload?.isCompleted;
      const taskEditingIndex = db.tasks.findIndex(
        (task) => task.id === idEditing
      );

      if (taskEditingIndex !== -1) {
        if (typeof newTaskTitle === "string" && newTaskTitle.trim() !== "")
          db.tasks[taskEditingIndex].title = newTaskTitle;
        if (typeof newTaskIsCompleted === "boolean")
          db.tasks[taskEditingIndex].isCompleted = newTaskIsCompleted;

        res.writeHead(200, headers);
        res.end(
          JSON.stringify({
            data: db.tasks[taskEditingIndex],
          })
        );
        return;
      } else {
        res.writeHead(404, headers);
        res.end(
          JSON.stringify({
            data: {
              message: "Task is not found",
            },
          })
        );
        return;
      }
    });
    return;
  }

  // DELETE ONE
  if (req.method === "DELETE" && req.url.startsWith("/api/tasks/")) {
    const idEditing = +req.url.split("/").pop();
    const taskEditingIndex = db.tasks.findIndex(
      (task) => task.id === idEditing
    );
    let taskDeleted;

    if (taskEditingIndex !== -1) {
      const newTasks = db.tasks.filter((task) => task.id !== idEditing);
      taskDeleted = db.tasks[taskEditingIndex];
      db.tasks = [...newTasks];
      res.writeHead(200, headers);
      res.end(
        JSON.stringify({
          data: taskDeleted,
        })
      );
      return;
    } else {
      res.writeHead(404, headers);
      res.end(
        JSON.stringify({
          data: {
            message: "Task is not found",
          },
        })
      );
      return;
    }
  }

  // PATH NOT FOUND
  res.writeHead(404, headers);
  res.end(
    JSON.stringify({
      data: {
        message: "Path not found",
      },
    })
  );
});

const port = process.env.PORT || 3000;

server.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
