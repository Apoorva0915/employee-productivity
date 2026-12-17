import net from "node:net";

function readResponse(socket: net.Socket): Promise<string> {
  return new Promise((resolve, reject) => {
    const onData = (chunk: Buffer) => {
      socket.off("error", onError);
      resolve(chunk.toString("utf8"));
    };
    const onError = (err: Error) => {
      socket.off("data", onData);
      reject(err);
    };
    socket.once("data", onData);
    socket.once("error", onError);
  });
}

function expectCode(response: string, code: string) {
  if (!response.startsWith(code)) {
    throw new Error(`SMTP unexpected response: ${response.trim()}`);
  }
}

async function command(socket: net.Socket, line: string, expect: string) {
  socket.write(`${line}\r\n`);
  const response = await readResponse(socket);
  expectCode(response, expect);
  return response;
}

function connectSmtp(host: string, port: number): Promise<net.Socket> {
  return new Promise((resolve, reject) => {
    const socket = net.connect({ host, port }, () => resolve(socket));
    socket.once("error", reject);
  });
}

export type SmtpSendInput = {
  host: string;
  port: number;
  from: string;
  to: string;
  user?: string;
  pass?: string;
  subject: string;
  text: string;
};

/** Minimal SMTP client for pilot MailHog / simple relays (no extra deps). */
export async function sendSmtpMail(input: SmtpSendInput): Promise<void> {
  const socket = await connectSmtp(input.host, input.port);
  try {
    const greeting = await readResponse(socket);
    expectCode(greeting, "220");

    await command(socket, `EHLO localhost`, "250");

    if (input.user && input.pass) {
      await command(socket, "AUTH LOGIN", "334");
      await command(socket, Buffer.from(input.user).toString("base64"), "334");
      await command(socket, Buffer.from(input.pass).toString("base64"), "235");
    }

    await command(socket, `MAIL FROM:<${input.from}>`, "250");
    await command(socket, `RCPT TO:<${input.to}>`, "250");
    await command(socket, "DATA", "354");

    const body = [
      `From: ${input.from}`,
      `To: ${input.to}`,
      `Subject: ${input.subject}`,
      "MIME-Version: 1.0",
      "Content-Type: text/plain; charset=utf-8",
      "",
      input.text,
    ].join("\r\n");

    socket.write(`${body}\r\n.\r\n`);
    const dataResponse = await readResponse(socket);
    expectCode(dataResponse, "250");

    await command(socket, "QUIT", "221");
  } finally {
    socket.destroy();
  }
}