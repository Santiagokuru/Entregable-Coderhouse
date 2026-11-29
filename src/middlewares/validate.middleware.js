export const validateBody = (schema) => {
    return (req, res, next) => {
        const result = schema.safeParse(req.body ?? {});
        if (!result.success) {
            return res.status(400).json({
                status: "error",
                message: "Error de validación",
                errors: result.error.issues.map(error=>({
                    field: error.path.join("."),
                    message:error.message
                }))
            })
        }
        req.body = result.data;
        next()
    }
}
