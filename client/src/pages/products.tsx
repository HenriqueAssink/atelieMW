import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter, Grid, List, Sparkles } from "lucide-react";
import type { Product, Category } from "@shared/schema";

export default function Products() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState<string>("name");

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: allProductsCombined = [] } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });



  const filteredProducts = allProductsCombined.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "all" || String(product.categoryId) === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Ordenar produtos
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case "name":
        return a.name.localeCompare(b.name);
      case "featured":
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      default:
        return 0;
    }
  });

  const handleWhatsAppContact = (productName: string) => {
    const message = `Olá! Gostaria de saber mais sobre o produto: ${productName}`;
    window.open(`https://wa.me/5549991981559?text=${encodeURIComponent(message)}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-charcoal text-white py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="font-serif text-4xl md:text-5xl font-bold mb-6 text-gold">
            Nossos Produtos
          </h1>
          <p className="text-xl text-light-gray max-w-3xl mx-auto">
            Explore nossa coleção completa de lingeries e moda praia, todas confeccionadas sob medida
          </p>
        </div>

        {/* Filtros e Busca */}
        <div className="bg-gray-800 rounded-xl p-6 mb-12">
          <div className="grid md:grid-cols-4 gap-4 items-end">
            {/* Busca */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-medium-gray h-4 w-4" />
              <Input
                placeholder="Buscar produtos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-gray-700 border-gray-600 text-white placeholder-medium-gray"
              />
            </div>

            {/* Categoria */}
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                <SelectValue placeholder="Categoria" />
              </SelectTrigger>
              <SelectContent className="bg-gray-700 border-gray-600">
                <SelectItem value="all">Todas as Categorias</SelectItem>
                <SelectItem value="lingerie">Lingerie</SelectItem>
                <SelectItem value="moda-praia">Moda Praia</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id.toString()}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Ordenação */}
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                <SelectValue placeholder="Ordenar por" />
              </SelectTrigger>
              <SelectContent className="bg-gray-700 border-gray-600">
                <SelectItem value="name">Nome</SelectItem>
                <SelectItem value="featured">Destaques</SelectItem>
              </SelectContent>
            </Select>

            {/* Modo de Visualização */}
            <div className="flex gap-2">
              <Button
                variant={viewMode === "grid" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("grid")}
                className={viewMode === "grid" ? "bg-gold text-charcoal" : "border-gray-600 text-white hover:bg-gray-700"}
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("list")}
                className={viewMode === "list" ? "bg-gold text-charcoal" : "border-gray-600 text-white hover:bg-gray-700"}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Resultados */}
        <div className="mb-8">
          <p className="text-medium-gray">
            Mostrando {sortedProducts.length} produto{sortedProducts.length !== 1 ? 's' : ''}
            {selectedCategory !== "all" && ` na categoria selecionada`}
            {searchTerm && ` para "${searchTerm}"`}
          </p>
        </div>

        {/* Grid de Produtos */}
        {viewMode === "grid" ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {sortedProducts.map((product) => (
              <Card key={product.id} className="group bg-gray-800 border-gray-600 rounded-xl overflow-hidden hover:scale-105 transition-all duration-300">
                <div className="relative">
                  <img 
                    src={product.images?.[0] || "https://images.unsplash.com/photo-1571513800374-df1bbe650e56?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=500"}
                    alt={product.name}
                    className="w-full h-64 object-cover"
                  />
                  {product.featured && (
                    <Badge className="absolute top-2 right-2 bg-gold text-charcoal">
                      <Sparkles className="w-3 h-3 mr-1" />
                      Destaque
                    </Badge>
                  )}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
                </div>
                
                <CardContent className="p-6">
                  <h3 className="font-serif text-xl font-bold mb-2 text-gold">{product.name}</h3>
                  <p className="text-medium-gray mb-4 line-clamp-2">
                    {product.description || "Peça exclusiva confeccionada sob medida"}
                  </p>

                  <Button 
                    className="w-full bg-gold text-charcoal hover:bg-yellow-300 font-semibold transition-colors duration-200"
                    onClick={() => handleWhatsAppContact(product.name)}
                  >
                    <i className="fab fa-whatsapp mr-2"></i>
                    Consultar no WhatsApp
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          /* Lista de Produtos */
          <div className="space-y-6">
            {sortedProducts.map((product) => (
              <Card key={product.id} className="bg-gray-800 border-gray-600 rounded-xl overflow-hidden hover:bg-gray-750 transition-colors duration-300">
                <div className="flex flex-col md:flex-row">
                  <div className="relative md:w-64 h-48 md:h-auto">
                    <img 
                      src={product.images?.[0] || "https://images.unsplash.com/photo-1571513800374-df1bbe650e56?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=500"}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                    {product.featured && (
                      <Badge className="absolute top-2 right-2 bg-gold text-charcoal">
                        <Sparkles className="w-3 h-3 mr-1" />
                        Destaque
                      </Badge>
                    )}
                  </div>
                  
                  <CardContent className="flex-1 p-6">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between h-full">
                      <div className="flex-1 mb-4 md:mb-0">
                        <h3 className="font-serif text-2xl font-bold mb-2 text-gold">{product.name}</h3>
                        <p className="text-light-gray mb-4 leading-relaxed">
                          {product.description || "Peça exclusiva confeccionada sob medida"}
                        </p>
                      </div>
                      
                      <div className="md:ml-6">
                        <Button 
                          size="lg"
                          className="bg-gold text-charcoal hover:bg-yellow-300 font-semibold transition-colors duration-200"
                          onClick={() => handleWhatsAppContact(product.name)}
                        >
                          <i className="fab fa-whatsapp mr-2"></i>
                          Consultar no WhatsApp
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Mensagem quando não há produtos */}
        {sortedProducts.length === 0 && (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-2xl font-bold mb-2 text-gold">Nenhum produto encontrado</h3>
            <p className="text-light-gray mb-6">
              Tente ajustar os filtros ou termo de busca para encontrar o que procura.
            </p>
            <Button 
              onClick={() => {
                setSearchTerm("");
                setSelectedCategory("all");
              }}
              className="bg-gold text-charcoal hover:bg-yellow-300"
            >
              Limpar Filtros
            </Button>
          </div>
        )}

        {/* Call to Action */}
        <div className="text-center mt-20 bg-gradient-to-r from-gray-800 to-gray-700 rounded-2xl p-12">
          <h2 className="font-serif text-3xl font-bold mb-4 text-gold">
            Não encontrou o que procura?
          </h2>
          <p className="text-xl text-light-gray mb-8 max-w-2xl mx-auto">
            Entre em contato conosco! Criamos peças personalizadas de acordo com seu gosto e necessidades.
          </p>
          <Button 
            size="lg"
            className="bg-gold text-charcoal hover:bg-yellow-300 font-semibold text-lg px-8 py-4"
            onClick={() => window.open('https://wa.me/5549991981559?text=Olá! Gostaria de solicitar uma peça personalizada', '_blank')}
          >
            <i className="fab fa-whatsapp mr-2"></i>
            Solicitar Peça Personalizada
          </Button>
        </div>
      </div>
    </div>
  );
}

