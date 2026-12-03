import Docker from "dockerode";

const docker = new Docker()

async function main() {

    const newContainer = await docker.createContainer({
        Image: "alpine:latest",
        Cmd: ["sh", "-c", "mkdir /app && echo 'helloaimunderthewater' > app/index.ts && ls app && cat app/index.ts"],
        Tty: true
    })

    const stream = await newContainer.attach({ stream: true, stdout: true, stderr: true })
    stream.pipe(process.stdout)

    await newContainer.start()
    await newContainer.wait()
    await newContainer.remove()
}

main()