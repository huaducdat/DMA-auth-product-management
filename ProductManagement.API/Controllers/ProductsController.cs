using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using ProductManagement.API.Data;
using ProductManagement.API.Models;

namespace ProductManagement.API.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class ProductsController : ControllerBase
{
    private readonly AppDbContext _context;

    public ProductsController(AppDbContext context)
    {
        _context = context;
    }

    // READ: Lấy danh sách sản phẩm
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var products = await _context.Products
            .ToListAsync();

        return Ok(products);
    }

    // READ: Lấy sản phẩm theo ID
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var product = await _context.Products
            .FindAsync(id);

        if (product == null)
        {
            return NotFound(new
            {
                message = "Không tìm thấy sản phẩm"
            });
        }

        return Ok(product);
    }

    // CREATE: Thêm sản phẩm
    [HttpPost]
    public async Task<IActionResult> Create(Product product)
    {
        product.Id = 0;

        _context.Products.Add(product);

        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetById),
            new { id = product.Id },
            product
        );
    }

    // UPDATE: Cập nhật sản phẩm
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(
        int id,
        Product request)
    {
        var product = await _context.Products
            .FindAsync(id);

        if (product == null)
        {
            return NotFound(new
            {
                message = "Không tìm thấy sản phẩm"
            });
        }

        product.Name = request.Name;
        product.Price = request.Price;
        product.Quantity = request.Quantity;
        product.Category = request.Category;
        product.Description = request.Description;

        await _context.SaveChangesAsync();

        return Ok(product);
    }

    // DELETE: Xóa sản phẩm
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var product = await _context.Products
            .FindAsync(id);

        if (product == null)
        {
            return NotFound(new
            {
                message = "Không tìm thấy sản phẩm"
            });
        }

        _context.Products.Remove(product);

        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "Xóa sản phẩm thành công"
        });
    }
}