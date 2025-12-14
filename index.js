const fs = require("fs");
const path = require("path");
const http = require("http");
const zlib = require("zlib"); //Note: Revised from w3school

//Part1: Core Modules

// 1. Use a readable stream to read a file in chunks and log each chunk. (0.5 Grade)
// • Input Example: "./big.txt"
// • Output Example: log each chunk
const bigFilePath = path.resolve("./big.txt");

const readChunkStream = fs.createReadStream(bigFilePath, {
  highWaterMark: 64,
});

readChunkStream.on("data", (chunk) => {
  console.log(chunk.toString());
});

readChunkStream.on("end", () => {
  console.log("Finished reading the file");
});

// 2. Use readable and writable streams to copy content from one file to another. (0.5 Grade)
// • Input Example: "./source.txt", "./dest.txt"
// • Output Example: File copied using streams
const sourcePath = path.resolve("./source.txt");
const destPath = path.resolve("./dest.txt");

fs.createReadStream(sourcePath).pipe(fs.createWriteStream(destPath));

// 3. Create a pipeline that reads a file, compresses it, and writes it to another file. (0.5 Grade)
// • Input Example: "./data.txt"
const inputFile = path.resolve("./data.txt");
const outputFile = path.resolve("./data.txt.gz");

fs.createReadStream(inputFile)
  .pipe(zlib.createGzip())
  .pipe(fs.createWriteStream(outputFile));

console.log("File compressed successfully");

// Part2: Simple CRUD Operations Using HTTP
const usersFile = path.resolve("./users.json");

const getUsers = () => {
  if (!fs.existsSync(usersFile)) {
    fs.writeFileSync(usersFile, JSON.stringify([]));
  }
  return JSON.parse(fs.readFileSync(usersFile, "utf8"));
};

const saveUsers = (users) => {
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
};

const server = http.createServer((req, res) => {
  const { url, method } = req;
  let data = "";

  req.on("data", (chunk) => {
    data += chunk;
  });

  req.on("end", () => {
    if (url === "/get-all-users" && method === "GET") {
      const users = getUsers();
      res.write(JSON.stringify(users));
      res.end();
    }

    else if (url === "/get-user-by-id" && method === "POST") {
      const { id } = JSON.parse(data);
      const users = getUsers();

      const user = users.find((u) => u.id === id);

      if (user) {
        res.write(JSON.stringify(user));
      } else {
        res.write("User not found");
      }
      res.end();
    }

    else if (url === "/add-user" && method === "POST") {
      const newUser = JSON.parse(data);
      const users = getUsers();

      if (!newUser.name) {
        res.write("Name is required");
        res.end();
        return;
      }

      const exists = users.find((u) => u.email === newUser.email);
      if (exists) {
        res.write("Email already exists");
        res.end();
        return;
      }

      newUser.id = users.length + 1;
      users.push(newUser);
      saveUsers(users);

      res.write(JSON.stringify(users));
      res.end();
    }

    else if (url === "/delete-user" && method === "DELETE") {
      const { id } = JSON.parse(data);
      const users = getUsers();

      const index = users.findIndex((u) => u.id === id);

      if (index !== -1) {
        users.splice(index, 1);
        saveUsers(users);
        res.write(JSON.stringify(users));
      } else {
        res.write("User not found");
      }
      res.end();
    }

else if (url === "/update-user" && method === "PATCH") {
  const updatedData = JSON.parse(data);
  const users = getUsers();

  const user = users.find(u => u.id === updatedData.id);

  if (user) {
    if (updatedData.name) user.name = updatedData.name;
    if (updatedData.age) user.age = updatedData.age;
    if (updatedData.email) user.email = updatedData.email;

    saveUsers(users);
    res.write(JSON.stringify(user));
  } else {
    res.write("User not found");
  }

  res.end();
}


    else {
      res.write("Server is running");
      res.end();
    }
  });
});

server.listen(3001, () => {
  console.log("Server is listening on port 3001");
});