import { OpenRouter } from "@openrouter/sdk"
import { Openrouter, type Input1, type InputsUnion1, type Message } from "@openrouter/sdk/models"
import express from "express"
import { tools } from "./tools"
import { Prompt } from "./prompt"
import { Role, type Input } from "@openrouter/sdk/models/operations"
import { convertOutputItemToInput } from "./convert"

const PORT = 3000
const currWorkingDir = process.cwd()

const app = express()
app.use(express.json())

const OpenRouterClient = new OpenRouter({ apiKey: process.env.API_KEY })

app.get("/prompt", async (req, res) => {

    try {

        const prompt = req.body.prompt
        if (!prompt) throw Error("not valid prompt")

        const inputs: InputsUnion1[] = [{ role: "user", content: prompt }]

        while (1) {

            let finalresponse;

            const response = await OpenRouterClient.responses.send({
                responsesRequest: {
                    model: "openrouter/free",
                    instructions: Prompt(currWorkingDir),
                    stream: true,
                    // tools: tools,
                    input: inputs,
                    /// why this 
                    maxOutputTokens: 1500,
                    reasoning: {
                        maxTokens: 50
                    }
                }
            })

            for await (const chunk of response) {
                if (chunk.type === "response.output_text.delta") {
                    res.write(chunk.delta)
                    console.log(chunk.delta)
                }
                if (chunk.type === "response.completed") {
                    finalresponse = chunk.response
                }
            }

            if (!finalresponse) {
                throw new Error("Stream ended without a completed response");
            }

            inputs.push(...finalresponse.output.map(convertOutputItemToInput))

            const toolcalls = finalresponse.output.filter(a => a.type === 'function_call')

            if (toolcalls.length == 0) {
                break;
            }

            toolcalls.forEach(() => {
                // toolcall logic 
            })

        }

        res.end()


    } catch (error: any) {

        res.json({
            msg: error.message ?? "some error , dekhle"
        })
    }

})

app.listen(PORT, async () => {
    console.log(PORT, "  : listening on this !")

})

