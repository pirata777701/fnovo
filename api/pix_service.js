class PixService {
    constructor(apiKey) {
        this.apiKey = apiKey;
        this.baseUrl = 'https://api-gateway.techbynet.com';
    }

    /**
     * Create a new PIX transaction
     * @param {Object} customerData - { name, email, cpf, phone, address: { street, number, complement, neighborhood, city, state, cep } }
     * @param {Object} productData - { title, price }
     * @returns {Promise<Object>} - The API response containing the QR Code
     */
    async createTransaction(customerData, productData) {
        // Amount parsing (ensure integer in cents)
        const amount = typeof productData.price === 'string' 
            ? parseInt(productData.price.replace(/\D/g, '')) 
            : productData.price;

        // Construct Payload
        const payload = {
            amount: amount,
            paymentMethod: "PIX",
            customer: {
                name: customerData.name,
                email: customerData.email,
                document: {
                    number: customerData.cpf.replace(/\D/g, ''),
                    type: "CPF"
                },
                phone: customerData.phone.replace(/\D/g, ''),
                address: {
                    street: customerData.address.street,
                    streetNumber: customerData.address.number,
                    complement: customerData.address.complement || '',
                    zipCode: customerData.address.cep.replace(/\D/g, ''),
                    neighborhood: customerData.address.neighborhood,
                    city: customerData.address.city,
                    state: customerData.address.state,
                    country: "br"
                }
            },
            items: [
                {
                    title: productData.title,
                    unitPrice: amount,
                    quantity: 1,
                    tangible: true,
                    externalRef: "plan-" + Date.now()
                }
            ],
            pix: {
                expiresInDays: 1
            }
        };

        try {
            const response = await fetch(`${this.baseUrl}/api/user/transactions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': this.apiKey,
                    'User-Agent': 'AtivoB2B/1.0'
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Erro ao criar transação PIX');
            }

            return data;
        } catch (error) {
            console.error('PixService Error:', error);
            throw error;
        }
    }
}

// Export for module systems or attach to window for simple script tags
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PixService;
} else {
    window.PixService = PixService;
}
