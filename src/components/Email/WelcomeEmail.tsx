import {
    Html,
    Head,
    Body,
    Container,
    Text,
    Button,
    Tailwind,
    render,
} from "react-email";

export function WelcomeEmail({ name }: { name: string }) {
    return (
        <Html>
            <Head />
            <Tailwind>
                <Body className="bg-gray-100 font-sans">
                    <Container className="bg-white p-6 rounded-lg my-8 mx-auto max-w-md">
                        <Text className="text-lg font-bold">Hi {name},</Text>
                        <Text className="text-gray-600">
                            Your account is ready. Click below to get started.
                        </Text>
                        <Button
                            href="https://example.com"
                            className="bg-black text-white px-4 py-2 rounded font-medium"
                        >
                            Open Dashboard
                        </Button>
                    </Container>
                </Body>
            </Tailwind>
        </Html>
    );
}

// Convert to HTML string for Nodemailer, Resend, AWS SES, etc.
const html = await render(<WelcomeEmail name="Alex" />);
